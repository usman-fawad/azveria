export interface MinimalIncomingRequest {
  method?: string;
  body?: unknown;
  on(event: 'data', listener: (chunk: Uint8Array | string) => void): unknown;
  on(event: 'end', listener: () => void): unknown;
  on(event: 'error', listener: (err: Error) => void): unknown;
  destroy?: () => void;
}

export interface MinimalServerResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(chunk?: string): void;
}

export interface ShopifyCheckoutLineInput {
  merchandiseId: string;
  quantity: number;
  attributes?: Array<{ key: string; value: string }>;
}

export interface ShopifyRuntimeConfig {
  storeDomain?: string;
  privateToken?: string;
  apiVersion?: string;
}

const DEFAULT_STORE_DOMAIN = 'ftiqwu-sx.myshopify.com';
const DEFAULT_API_VERSION = '2025-01';
const MAX_BODY_BYTES = 64 * 1024;
const VARIANT_GID_PATTERN = /^gid:\/\/shopify\/ProductVariant\/\d+$/;

const CART_CREATE_MUTATION = `
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        totalQuantity
      }
      userErrors {
        field
        message
      }
    }
  }
`;

function getProcessEnv(): Record<string, string | undefined> {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return proc?.env ?? {};
}

function sendJson(res: MinimalServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: MinimalIncomingRequest): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    const encoder = new TextEncoder();

    req.on('data', (chunk) => {
      const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : new Uint8Array(chunk);
      totalBytes += bytes.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('Request payload too large.'));
        req.destroy?.();
        return;
      }
      chunks.push(bytes);
    });

    req.on('end', () => {
      try {
        const merged = new Uint8Array(totalBytes);
        let offset = 0;
        for (const c of chunks) {
          merged.set(c, offset);
          offset += c.length;
        }
        const raw = new TextDecoder().decode(merged).trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function normalizeStoreDomain(rawDomain: string): string {
  return rawDomain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
}

function validateLines(rawLines: unknown): ShopifyCheckoutLineInput[] | null {
  if (!Array.isArray(rawLines) || rawLines.length === 0 || rawLines.length > 50) {
    return null;
  }

  const sanitized: ShopifyCheckoutLineInput[] = [];
  for (const line of rawLines) {
    if (!line || typeof line !== 'object') return null;
    const item = line as Record<string, unknown>;
    const merchandiseId = typeof item.merchandiseId === 'string' ? item.merchandiseId.trim() : '';
    const quantity = typeof item.quantity === 'number' ? Math.floor(item.quantity) : 0;

    if (!VARIANT_GID_PATTERN.test(merchandiseId) || quantity < 1 || quantity > 99) {
      return null;
    }

    const attributes: Array<{ key: string; value: string }> = [];
    if (Array.isArray(item.attributes)) {
      for (const attr of item.attributes.slice(0, 10)) {
        if (!attr || typeof attr !== 'object') continue;
        const a = attr as Record<string, unknown>;
        const key = typeof a.key === 'string' ? a.key.trim().slice(0, 64) : '';
        const value = typeof a.value === 'string' ? a.value.trim().slice(0, 160) : '';
        if (key && value) {
          attributes.push({ key, value });
        }
      }
    }

    sanitized.push(
      attributes.length > 0
        ? { merchandiseId, quantity, attributes }
        : { merchandiseId, quantity }
    );
  }

  return sanitized;
}

/**
 * Handles POST /api/shopify-checkout on both Vercel Serverless Functions
 * and the local Vite dev server without ever exposing the private token.
 */
export async function handleShopifyCheckoutRequest(
  req: MinimalIncomingRequest,
  res: MinimalServerResponse,
  runtimeConfig: ShopifyRuntimeConfig = {}
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const env = getProcessEnv();
  const storeDomain = normalizeStoreDomain(
    runtimeConfig.storeDomain || env.SHOPIFY_STORE_DOMAIN || DEFAULT_STORE_DOMAIN
  );
  const privateToken = (
    runtimeConfig.privateToken ||
    env.SHOPIFY_PRIVATE_TOKEN ||
    ''
  ).trim();
  const apiVersion = (
    runtimeConfig.apiVersion ||
    env.SHOPIFY_API_VERSION ||
    DEFAULT_API_VERSION
  ).trim();

  if (!storeDomain || !privateToken) {
    sendJson(res, 503, {
      error: 'Shopify checkout is not configured on the server.',
    });
    return;
  }

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(req);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid request body.';
    sendJson(res, 400, { error: message });
    return;
  }

  const bodyObj =
    parsedBody && typeof parsedBody === 'object'
      ? (parsedBody as Record<string, unknown>)
      : {};
  const lines = validateLines(bodyObj.lines);
  if (!lines) {
    sendJson(res, 400, { error: 'Cart lines are missing or invalid.' });
    return;
  }

  const note =
    typeof bodyObj.note === 'string' && bodyObj.note.trim()
      ? bodyObj.note.trim().slice(0, 500)
      : 'AZVERIA order with complimentary expedited shipping.';

  try {
    const shopifyRes = await fetch(
      `https://${storeDomain}/api/${apiVersion}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Shopify-Storefront-Private-Token': privateToken,
        },
        body: JSON.stringify({
          query: CART_CREATE_MUTATION,
          variables: {
            input: {
              lines,
              note,
            },
          },
        }),
      }
    );

    if (!shopifyRes.ok) {
      sendJson(res, 502, {
        error: `Unable to reach Shopify checkout (HTTP ${shopifyRes.status}).`,
      });
      return;
    }

    const json = (await shopifyRes.json()) as {
      data?: {
        cartCreate?: {
          cart?: { id: string; checkoutUrl: string; totalQuantity: number } | null;
          userErrors?: Array<{ field?: string[]; message: string }>;
        };
      };
      errors?: Array<{ message: string }>;
    };

    const topError = json.errors?.[0]?.message;
    if (topError) {
      sendJson(res, 502, { error: topError });
      return;
    }

    const userError = json.data?.cartCreate?.userErrors?.[0]?.message;
    if (userError) {
      sendJson(res, 400, { error: userError });
      return;
    }

    const cart = json.data?.cartCreate?.cart;
    if (!cart?.checkoutUrl || !cart.checkoutUrl.startsWith('https://')) {
      sendJson(res, 502, {
        error: 'Shopify did not return a valid checkout URL.',
      });
      return;
    }

    sendJson(res, 200, {
      cartId: cart.id,
      checkoutUrl: cart.checkoutUrl,
      totalQuantity: cart.totalQuantity,
    });
  } catch {
    sendJson(res, 502, {
      error: 'Unable to connect to Shopify checkout right now. Please try again.',
    });
  }
}
