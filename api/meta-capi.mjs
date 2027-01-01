import { createHash } from 'node:crypto';

const DEFAULT_PIXEL_ID = '1941465990629955';
const DEFAULT_GRAPH_VERSION = 'v21.0';
const ALLOWED_EVENTS = new Set(['PageView', 'ViewContent', 'AddToCart']);
const SHA256_HEX_RE = /^[a-f0-9]{64}$/i;

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeSafe(val);
  }
  return out;
}

function decodeSafe(value) {
  if (!value || typeof value !== 'string') return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function normalizeAndHash(value, mode = 'default') {
  if (!value || typeof value !== 'string') return undefined;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return undefined;
  if (SHA256_HEX_RE.test(trimmed)) return trimmed;

  if (mode === 'geo') {
    const cleaned = trimmed.replace(/[^\p{L}\p{N}]/gu, '');
    return cleaned ? sha256(cleaned) : undefined;
  }

  return sha256(trimmed);
}

function getHeader(req, name) {
  const raw = req.headers?.[name];
  if (Array.isArray(raw)) return raw[0] || '';
  return typeof raw === 'string' ? raw : '';
}

async function parseBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) {
      try {
        return JSON.parse(req.body.toString('utf8'));
      } catch {
        return {};
      }
    }
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return {};
      }
    }
    if (typeof req.body === 'object') {
      return req.body;
    }
  }

  if (req && typeof req[Symbol.asyncIterator] === 'function') {
    try {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  return {};
}

function normalizeCustomData(eventName, rawCustomData) {
  if (eventName === 'PageView') return undefined;
  if (!rawCustomData || typeof rawCustomData !== 'object') return undefined;

  const contentIds = Array.isArray(rawCustomData.content_ids)
    ? rawCustomData.content_ids.map((id) => String(id).trim()).filter(Boolean)
    : [];
  const valueNum = Number(rawCustomData.value);
  const currency =
    typeof rawCustomData.currency === 'string' && rawCustomData.currency.trim()
      ? rawCustomData.currency.trim().toUpperCase()
      : 'PKR';

  const normalized = {
    ...(contentIds.length > 0 ? { content_ids: contentIds } : {}),
    content_type:
      typeof rawCustomData.content_type === 'string' && rawCustomData.content_type.trim()
        ? rawCustomData.content_type.trim()
        : 'product',
    value: Number.isFinite(valueNum) ? valueNum : 0,
    currency,
  };

  if (eventName === 'AddToCart') {
    const numItems = Number(rawCustomData.num_items);
    normalized.num_items = Number.isFinite(numItems) && numItems > 0 ? Math.floor(numItems) : 1;
  }

  return normalized;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const accessToken = (process.env.META_CAPI_ACCESS_TOKEN || '').trim();
  if (!accessToken) {
    return res.status(200).json({ ok: false, skipped: 'META_CAPI_ACCESS_TOKEN not configured' });
  }

  const body = await parseBody(req);
  const eventName = typeof body.eventName === 'string' ? body.eventName.trim() : '';
  const eventId = typeof body.eventId === 'string' ? body.eventId.trim() : '';

  if (!ALLOWED_EVENTS.has(eventName) || !eventId) {
    return res.status(400).json({ ok: false, error: 'Invalid event payload' });
  }

  const pixelId = (process.env.META_PIXEL_ID || DEFAULT_PIXEL_ID).trim();
  const graphVersion = (process.env.META_GRAPH_API_VERSION || DEFAULT_GRAPH_VERSION).trim();
  const testEventCode = (process.env.META_TEST_EVENT_CODE || '').trim();

  const cookies = parseCookies(getHeader(req, 'cookie'));
  const forwardedFor = getHeader(req, 'x-vercel-forwarded-for') || getHeader(req, 'x-forwarded-for');
  const clientIp =
    forwardedFor.split(',')[0]?.trim() ||
    getHeader(req, 'x-real-ip').trim() ||
    req.socket?.remoteAddress ||
    '';
  const userAgent =
    getHeader(req, 'user-agent').trim() ||
    (typeof body.userAgent === 'string' ? body.userAgent.trim() : '');

  const fbp =
    cookies._fbp ||
    (typeof body.fbp === 'string' && body.fbp.trim()) ||
    undefined;
  const fbc =
    cookies._fbc ||
    (typeof body.fbc === 'string' && body.fbc.trim()) ||
    undefined;

  const externalIdHash = normalizeAndHash(
    (typeof body.externalId === 'string' && body.externalId) || cookies._azv_eid || ''
  );
  const emailHash = normalizeAndHash(typeof body.em === 'string' ? body.em : '');

  const rawCountry = decodeSafe(getHeader(req, 'x-vercel-ip-country')).trim().toLowerCase();
  const countryHash = /^[a-z]{2}$/.test(rawCountry) ? sha256(rawCountry) : undefined;
  const cityHash = normalizeAndHash(decodeSafe(getHeader(req, 'x-vercel-ip-city')), 'geo');
  const stateHash = normalizeAndHash(
    decodeSafe(getHeader(req, 'x-vercel-ip-country-region')),
    'geo'
  );
  const rawPostal = decodeSafe(getHeader(req, 'x-vercel-ip-postal-code')).trim().toLowerCase();
  const normalizedPostal =
    rawCountry === 'us'
      ? rawPostal.split('-')[0].replace(/[^\p{L}\p{N}]/gu, '')
      : rawPostal.replace(/[^\p{L}\p{N}]/gu, '');
  const zipHash = normalizedPostal ? sha256(normalizedPostal) : undefined;

  const userData = {};
  if (clientIp) userData.client_ip_address = clientIp;
  if (userAgent) userData.client_user_agent = userAgent;
  if (fbp) userData.fbp = fbp;
  if (fbc) userData.fbc = fbc;
  if (externalIdHash) userData.external_id = [externalIdHash];
  if (emailHash) userData.em = [emailHash];
  if (countryHash) userData.country = [countryHash];
  if (cityHash) userData.ct = [cityHash];
  if (stateHash) userData.st = [stateHash];
  if (zipHash) userData.zp = [zipHash];

  const eventPayload = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: 'website',
    event_source_url:
      typeof body.eventSourceUrl === 'string' && body.eventSourceUrl
        ? body.eventSourceUrl
        : 'https://azveria.com/',
    user_data: userData,
  };

  const customData = normalizeCustomData(eventName, body.customData);
  if (customData) {
    eventPayload.custom_data = customData;
  }

  const graphPayload = {
    data: [eventPayload],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  try {
    const response = await fetch(
      `https://graph.facebook.com/${encodeURIComponent(graphVersion)}/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(graphPayload),
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({ ok: false, meta: data });
    }
    return res.status(200).json({ ok: true, events_received: data.events_received ?? 1 });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Meta CAPI network failure',
    });
  }
}
