import {
  addCustomSource,
  deactivateCustomSource,
  ensureCustomSourcesTab,
  getCustomSourcesStoreStatus,
  listCustomSources,
} from './lib/customSourcesStore.js';
import { clearCustomSourcesCache, fetchUrlAsText } from './lib/customSources.js';
import {
  adminNotConfiguredResponse,
  adminUnauthorizedResponse,
  isAdminAuthorized,
} from './lib/adminAuth.js';

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'https://www.woodridge.co.za',
  'https://woodridge.co.za',
  'https://woodridge-chat.vercel.app',
  'https://woodridge-chatbot.vercel.app',
];

/** @param {string | undefined} origin @param {import('http').IncomingMessage} req */
function applyCors(origin, req, res) {
  if (!origin) return true;

  const host = req.headers['x-forwarded-host'] || req.headers.host;
  let allowed = ALLOWED_ORIGINS.includes(origin);

  if (!allowed && host) {
    const httpsOrigin = `https://${String(host).split(',')[0].trim()}`;
    allowed = origin === httpsOrigin || origin === `http://${String(host).split(',')[0].trim()}`;
  }

  if (!allowed) {
    try {
      const { hostname } = new URL(origin);
      if (hostname.endsWith('.vercel.app') && hostname.includes('woodridge-chat')) {
        allowed = true;
      }
    } catch {
      /* invalid origin */
    }
  }

  if (!allowed) {
    res.status(403).json({ error: 'forbidden' });
    return false;
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  return true;
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (!applyCors(origin, req, res)) return;

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Key, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (!process.env.SOURCES_ADMIN_SECRET?.trim()) {
    return adminNotConfiguredResponse(res);
  }

  if (!isAdminAuthorized(req)) {
    return adminUnauthorizedResponse(res);
  }

  try {
    if (req.method === 'GET') {
      const status = getCustomSourcesStoreStatus();
      const sources = await listCustomSources();
      return res.status(200).json({ status, sources });
    }

    if (req.method === 'POST') {
      const { title, type, content, url } = req.body || {};

      if (!title?.trim()) {
        return res.status(400).json({ error: 'invalid', message: 'Title is required.' });
      }

      const sourceType = type === 'url' ? 'url' : 'text';
      let body = '';
      let sourceUrl = null;

      if (sourceType === 'url') {
        sourceUrl = (url || content || '').trim();
        if (!sourceUrl) {
          return res.status(400).json({ error: 'invalid', message: 'URL is required for url sources.' });
        }
        try {
          body = await fetchUrlAsText(sourceUrl);
        } catch (err) {
          return res.status(400).json({
            error: 'fetch_failed',
            message: `Could not fetch URL: ${err instanceof Error ? err.message : err}`,
          });
        }
        if (!body.trim()) {
          return res.status(400).json({
            error: 'empty_content',
            message: 'The URL returned no usable text content.',
          });
        }
      } else {
        body = (content || '').trim();
        if (!body) {
          return res.status(400).json({ error: 'invalid', message: 'Content is required for text sources.' });
        }
      }

      await ensureCustomSourcesTab();
      const result = await addCustomSource({
        title: title.trim(),
        type: sourceType,
        body,
        sourceUrl,
      });

      if (!result.ok) {
        return res.status(503).json({
          error: result.reason,
          message: 'Could not save source. Check Google Sheets configuration.',
        });
      }

      clearCustomSourcesCache();
      return res.status(201).json({ source: result.source });
    }

    if (req.method === 'PATCH') {
      const { id } = req.body || {};
      if (!id?.trim()) {
        return res.status(400).json({ error: 'invalid', message: 'Source id is required.' });
      }

      const result = await deactivateCustomSource(id.trim());
      if (!result.ok) {
        const status = result.reason === 'not_found' ? 404 : 503;
        return res.status(status).json({
          error: result.reason,
          message: result.reason === 'not_found' ? 'Source not found.' : 'Could not update source.',
        });
      }

      clearCustomSourcesCache();
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'method' });
  } catch (err) {
    console.error('[Sources API] Error:', err);
    return res.status(500).json({ error: 'unavailable' });
  }
}
