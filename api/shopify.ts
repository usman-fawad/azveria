export interface MinimalIncomingRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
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

export interface ShopifyRuntimeConfig {
  storeDomain?: string;
  privateToken?: string;
  apiVersion?: string;
}

interface ShopifyCartLineAddInput {
  merchandiseId: string;
  quantity: number;
  attributes?: Array<{ key: string; value: string }>;
}

interface ShopifyCartLineUpdateInput {
  id: string;
  quantity: number;
}

const DEFAULT_API_VERSION = '2026-10';
const MAX_BODY_BYTES = 64 * 1024;
const VARIANT_GID_PATTERN = /^gid:\/\/shopify\/ProductVariant\/\d+$/;
const CART_GID_PATTERN = /^gid:\/\/shopify\/Cart\/[^\s]+$/;
const CART_LINE_GID_PATTERN = /^gid:\/\/shopify\/CartLine\/[^\s]+$/;

const CATALOG_QUERY = `
  query StorefrontCatalog {
    shop {
      name
      primaryDomain {
        url
      }
      paymentSettings {
        currencyCode
      }
    }
    collections(first: 25) {
      nodes {
        id
        title
        handle
        description
        products(first: 50) {
          nodes {
            id
            handle
          }
        }
      }
    }
    products(first: 50) {
      nodes {
        id
        title
        handle
        productType
        tags
        description
        descriptionHtml
        availableForSale
        featuredImage {
          url
          altText
        }
        images(first: 20) {
          nodes {
            url
            altText
            width
            height
          }
        }
        options {
          id
          name
          values
        }
        ratingMetafield: metafield(namespace: "reviews", key: "rating") {
          value
        }
        ratingCountMetafield: metafield(namespace: "reviews", key: "rating_count") {
          value
        }
        variants(first: 50) {
          nodes {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
            image {
              url
              altText
            }
            selectedOptions {
              name
              value
            }
          }
        }
      }
    }
  }
`;

const CART_FIELDS_FRAGMENT = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    note
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
      totalAmount {
        amount
        currencyCode
      }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        attributes {
          key
          value
        }
        cost {
          totalAmount {
            amount
            currencyCode
          }
          amountPerQuantity {
            amount
            currencyCode
          }
          compareAtAmountPerQuantity {
            amount
            currencyCode
          }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
            image {
              url
              altText
            }
            selectedOptions {
              name
              value
            }
            product {
              id
              title
              handle
              productType
              featuredImage {
                url
                altText
              }
            }
          }
        }
      }
    }
  }
`;

const CART_GET_QUERY = `
  ${CART_FIELDS_FRAGMENT}
  query CartGet($cartId: ID!) {
    cart(id: $cartId) {
      ...CartFields
    }
  }
`;

const CART_CREATE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_ADD_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_UPDATE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...CartFields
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
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    if (req.body instanceof Uint8Array) {
      const text = new TextDecoder().decode(req.body).trim();
      return text ? JSON.parse(text) : {};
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

function extractBuyerIp(req: MinimalIncomingRequest): string | undefined {
  const headers = req.headers ?? {};
  const forwarded = headers['x-forwarded-for'];
  const rawForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof rawForwarded === 'string' && rawForwarded.trim()) {
    const first = rawForwarded.split(',')[0]?.trim();
    if (first && !first.startsWith('127.') && first !== '::1') return first;
  }

  const realIp = headers['x-real-ip'];
  const rawRealIp = Array.isArray(realIp) ? realIp[0] : realIp;
  if (typeof rawRealIp === 'string' && rawRealIp.trim()) {
    const ip = rawRealIp.trim();
    if (!ip.startsWith('127.') && ip !== '::1') return ip;
  }

  const remote = req.socket?.remoteAddress?.trim();
  if (remote && !remote.startsWith('127.') && remote !== '::1' && !remote.startsWith('::ffff:127.')) {
    return remote.replace(/^::ffff:/, '');
  }
  return undefined;
}

function sanitizeAttributes(rawAttrs: unknown): Array<{ key: string; value: string }> {
  if (!Array.isArray(rawAttrs)) return [];
  const out: Array<{ key: string; value: string }> = [];
  for (const attr of rawAttrs.slice(0, 10)) {
    if (!attr || typeof attr !== 'object') continue;
    const a = attr as Record<string, unknown>;
    const key = typeof a.key === 'string' ? a.key.trim().slice(0, 64) : '';
    const value = typeof a.value === 'string' ? a.value.trim().slice(0, 160) : '';
    if (key && value) {
      out.push({ key, value });
    }
  }
  return out;
}

function validateAddLines(rawLines: unknown): ShopifyCartLineAddInput[] | null {
  if (!Array.isArray(rawLines) || rawLines.length === 0 || rawLines.length > 50) {
    return null;
  }
  const sanitized: ShopifyCartLineAddInput[] = [];
  for (const line of rawLines) {
    if (!line || typeof line !== 'object') return null;
    const item = line as Record<string, unknown>;
    const merchandiseId = typeof item.merchandiseId === 'string' ? item.merchandiseId.trim() : '';
    const quantity = typeof item.quantity === 'number' ? Math.floor(item.quantity) : 0;
    if (!VARIANT_GID_PATTERN.test(merchandiseId) || quantity < 1 || quantity > 99) {
      return null;
    }
    const attributes = sanitizeAttributes(item.attributes);
    sanitized.push(
      attributes.length > 0
        ? { merchandiseId, quantity, attributes }
        : { merchandiseId, quantity }
    );
  }
  return sanitized;
}

function validateUpdateLines(rawLines: unknown): ShopifyCartLineUpdateInput[] | null {
  if (!Array.isArray(rawLines) || rawLines.length === 0 || rawLines.length > 50) {
    return null;
  }
  const sanitized: ShopifyCartLineUpdateInput[] = [];
  for (const line of rawLines) {
    if (!line || typeof line !== 'object') return null;
    const item = line as Record<string, unknown>;
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const quantity = typeof item.quantity === 'number' ? Math.floor(item.quantity) : -1;
    if (!CART_LINE_GID_PATTERN.test(id) || quantity < 0 || quantity > 99) {
      return null;
    }
    sanitized.push({ id, quantity });
  }
  return sanitized;
}

function validateLineIds(rawIds: unknown): string[] | null {
  if (!Array.isArray(rawIds) || rawIds.length === 0 || rawIds.length > 50) {
    return null;
  }
  const ids: string[] = [];
  for (const val of rawIds) {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    if (!CART_LINE_GID_PATTERN.test(trimmed)) return null;
    ids.push(trimmed);
  }
  return ids;
}

async function executeShopifyGraphql<T>(
  storeDomain: string,
  apiVersion: string,
  privateToken: string,
  buyerIp: string | undefined,
  query: string,
  variables: Record<string, unknown> = {}
): Promise<{ status: number; data?: T; error?: string }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Shopify-Storefront-Private-Token': privateToken,
  };
  if (buyerIp) {
    headers['Shopify-Storefront-Buyer-IP'] = buyerIp;
  }

  const res = await fetch(`https://${storeDomain}/api/${apiVersion}/graphql.json`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    return {
      status: 502,
      error: `Unable to reach Shopify Storefront API (HTTP ${res.status}).`,
    };
  }

  const payload = (await res.json()) as {
    data?: T;
    errors?: Array<{ message?: string }>;
  };

  if (payload.errors?.length) {
    return {
      status: 502,
      error: payload.errors[0]?.message || 'Shopify GraphQL request failed.',
    };
  }

  return { status: 200, data: payload.data };
}

/**
 * Self-contained server-side Shopify Storefront API (2026-10) proxy handler.
 * Works identically in Vercel Node ESM Serverless Functions and local Vite dev
 * without relative module imports that can fail under `"type": "module"`.
 */
export async function handleShopifyApiRequest(
  req: MinimalIncomingRequest,
  res: MinimalServerResponse,
  runtimeConfig: ShopifyRuntimeConfig = {}
): Promise<void> {
  const env = getProcessEnv();
  const storeDomain = normalizeStoreDomain(
    runtimeConfig.storeDomain || env.SHOPIFY_STORE_DOMAIN || ''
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
      error:
        'Shopify API credentials are not configured on the server. Add SHOPIFY_STORE_DOMAIN and SHOPIFY_PRIVATE_TOKEN environment variables.',
    });
    return;
  }

  const buyerIp = extractBuyerIp(req);

  if (req.method === 'GET') {
    try {
      const result = await executeShopifyGraphql<Record<string, unknown>>(
        storeDomain,
        apiVersion,
        privateToken,
        buyerIp,
        CATALOG_QUERY
      );
      if (result.error || !result.data) {
        sendJson(res, result.status, { error: result.error || 'Failed to load Shopify catalog.' });
        return;
      }
      sendJson(res, 200, result.data);
    } catch {
      sendJson(res, 502, {
        error: 'Unable to connect to Shopify right now. Please try again.',
      });
    }
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Invalid request body.',
    });
    return;
  }

  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const action = typeof payload.action === 'string' ? payload.action.trim() : '';

  try {
    if (action === 'catalog') {
      const result = await executeShopifyGraphql<Record<string, unknown>>(
        storeDomain,
        apiVersion,
        privateToken,
        buyerIp,
        CATALOG_QUERY
      );
      if (result.error || !result.data) {
        sendJson(res, result.status, { error: result.error || 'Failed to load Shopify catalog.' });
        return;
      }
      sendJson(res, 200, result.data);
      return;
    }

    if (action === 'cartGet') {
      const cartId = typeof payload.cartId === 'string' ? payload.cartId.trim() : '';
      if (!CART_GID_PATTERN.test(cartId)) {
        sendJson(res, 400, { error: 'Valid cartId is required.' });
        return;
      }
      const result = await executeShopifyGraphql<{ cart?: unknown }>(
        storeDomain,
        apiVersion,
        privateToken,
        buyerIp,
        CART_GET_QUERY,
        { cartId }
      );
      if (result.error) {
        sendJson(res, result.status, { error: result.error });
        return;
      }
      sendJson(res, 200, { cart: result.data?.cart ?? null });
      return;
    }

    if (action === 'cartCreate') {
      const lines = validateAddLines(payload.lines);
      if (!lines) {
        sendJson(res, 400, { error: 'Cart lines are missing or invalid.' });
        return;
      }
      const note =
        typeof payload.note === 'string' && payload.note.trim()
          ? payload.note.trim().slice(0, 500)
          : 'AZVERIA order with complimentary expedited shipping.';
      const result = await executeShopifyGraphql<{
        cartCreate?: {
          cart?: unknown;
          userErrors?: Array<{ message: string }>;
        };
      }>(storeDomain, apiVersion, privateToken, buyerIp, CART_CREATE_MUTATION, {
        input: { lines, note },
      });
      if (result.error) {
        sendJson(res, result.status, { error: result.error });
        return;
      }
      const userError = result.data?.cartCreate?.userErrors?.[0]?.message;
      if (userError) {
        sendJson(res, 400, { error: userError });
        return;
      }
      sendJson(res, 200, { cart: result.data?.cartCreate?.cart ?? null });
      return;
    }

    if (action === 'cartLinesAdd') {
      const cartId = typeof payload.cartId === 'string' ? payload.cartId.trim() : '';
      const lines = validateAddLines(payload.lines);
      if (!CART_GID_PATTERN.test(cartId) || !lines) {
        sendJson(res, 400, { error: 'Valid cartId and lines are required.' });
        return;
      }
      const result = await executeShopifyGraphql<{
        cartLinesAdd?: {
          cart?: unknown;
          userErrors?: Array<{ message: string }>;
        };
      }>(storeDomain, apiVersion, privateToken, buyerIp, CART_LINES_ADD_MUTATION, {
        cartId,
        lines,
      });
      if (result.error) {
        sendJson(res, result.status, { error: result.error });
        return;
      }
      const userError = result.data?.cartLinesAdd?.userErrors?.[0]?.message;
      if (userError) {
        sendJson(res, 400, { error: userError });
        return;
      }
      sendJson(res, 200, { cart: result.data?.cartLinesAdd?.cart ?? null });
      return;
    }

    if (action === 'cartLinesUpdate') {
      const cartId = typeof payload.cartId === 'string' ? payload.cartId.trim() : '';
      const lines = validateUpdateLines(payload.lines);
      if (!CART_GID_PATTERN.test(cartId) || !lines) {
        sendJson(res, 400, { error: 'Valid cartId and update lines are required.' });
        return;
      }
      const result = await executeShopifyGraphql<{
        cartLinesUpdate?: {
          cart?: unknown;
          userErrors?: Array<{ message: string }>;
        };
      }>(storeDomain, apiVersion, privateToken, buyerIp, CART_LINES_UPDATE_MUTATION, {
        cartId,
        lines,
      });
      if (result.error) {
        sendJson(res, result.status, { error: result.error });
        return;
      }
      const userError = result.data?.cartLinesUpdate?.userErrors?.[0]?.message;
      if (userError) {
        sendJson(res, 400, { error: userError });
        return;
      }
      sendJson(res, 200, { cart: result.data?.cartLinesUpdate?.cart ?? null });
      return;
    }

    if (action === 'cartLinesRemove') {
      const cartId = typeof payload.cartId === 'string' ? payload.cartId.trim() : '';
      const lineIds = validateLineIds(payload.lineIds);
      if (!CART_GID_PATTERN.test(cartId) || !lineIds) {
        sendJson(res, 400, { error: 'Valid cartId and lineIds are required.' });
        return;
      }
      const result = await executeShopifyGraphql<{
        cartLinesRemove?: {
          cart?: unknown;
          userErrors?: Array<{ message: string }>;
        };
      }>(storeDomain, apiVersion, privateToken, buyerIp, CART_LINES_REMOVE_MUTATION, {
        cartId,
        lineIds,
      });
      if (result.error) {
        sendJson(res, result.status, { error: result.error });
        return;
      }
      const userError = result.data?.cartLinesRemove?.userErrors?.[0]?.message;
      if (userError) {
        sendJson(res, 400, { error: userError });
        return;
      }
      sendJson(res, 200, { cart: result.data?.cartLinesRemove?.cart ?? null });
      return;
    }

    sendJson(res, 400, { error: 'Unsupported Shopify action.' });
  } catch {
    sendJson(res, 502, {
      error: 'Unable to communicate with Shopify right now. Please try again.',
    });
  }
}

export default async function handler(
  req: MinimalIncomingRequest,
  res: MinimalServerResponse
): Promise<void> {
  await handleShopifyApiRequest(req, res);
}
