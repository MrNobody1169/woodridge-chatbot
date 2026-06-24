import {
  listCustomSources,
} from './customSourcesStore.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10000;
const MAX_SOURCES_IN_PROMPT = 25;
const MAX_BODY_PER_SOURCE = 4000;

/** @type {{ data: import('./customSourcesStore.js').CustomSource[]; fetchedAt: number } | null} */
let cache = null;

/**
 * @param {string} html
 */
function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * @param {string} url
 */
export async function fetchUrlAsText(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'WoodridgeAssistant/1.0 (source-sync)' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const blockMatch = html.match(
      /<div class="contentBlock-text">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i,
    );
    const text = stripHtml(blockMatch?.[1] || html);
    return text.slice(0, 12000);
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * @returns {Promise<import('./customSourcesStore.js').CustomSource[]>}
 */
export async function getCustomSources() {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const data = await listCustomSources();
  cache = { data, fetchedAt: now };
  return data;
}

/** Visible for tests and after admin writes. */
export function clearCustomSourcesCache() {
  cache = null;
}

/**
 * @param {import('./customSourcesStore.js').CustomSource[]} sources
 */
export function formatCustomSourcesForPrompt(sources) {
  if (!sources?.length) {
    return '';
  }

  const active = sources
    .filter((source) => source.body?.trim())
    .slice(0, MAX_SOURCES_IN_PROMPT);

  if (!active.length) return '';

  const lines = [
    '=== CUSTOM SOURCES (added by Woodridge staff — use together with the knowledge base) ===',
    'These entries are maintained by the school and may be more current than the main knowledge base for their topic. Prefer them when they directly answer the question. Do not invent details beyond what each source states.',
    '',
  ];

  for (const source of active) {
    lines.push(`--- ${source.title} (${source.type === 'url' ? 'from URL' : 'staff note'}) ---`);
    if (source.sourceUrl) lines.push(`URL: ${source.sourceUrl}`);
    if (source.updatedAt) lines.push(`Last updated: ${source.updatedAt}`);
    lines.push(source.body.slice(0, MAX_BODY_PER_SOURCE));
    lines.push('');
  }

  return lines.join('\n').trim();
}
