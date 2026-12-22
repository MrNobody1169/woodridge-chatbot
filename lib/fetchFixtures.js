export const DERBY_PAGE_URL =
  'https://www.woodridge.co.za/woodridge-college-prep-derby-days';

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const FETCH_TIMEOUT_MS = 8000;

/**
 * @typedef {Object} LiveFixtures
 * @property {string} sourceUrl
 * @property {string | null} opponent
 * @property {string | null} date
 * @property {string | null} timetableImageUrl
 * @property {string | null} visitorInfo
 * @property {string} fetchedAt
 */

const FIXTURE_KEYWORDS =
  /\b(fixtures?|derby|derbies|weekend|match(?:es)?|saturday|sunday|home\s+turf|sports?\s+schedule|what(?:'s| is)\s+on|playing|kick[- ]?off|timetable|rugby|hockey|netball|cricket|water\s+polo|soccer)\b/i;

/** @type {{ data: LiveFixtures | null; fetchedAt: number } | null} */
let cache = null;

/**
 * @param {string} text
 */
export function looksLikeFixtureQuestion(text) {
  return FIXTURE_KEYWORDS.test(text);
}

/**
 * @param {string} html
 */
function stripHtml(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * @param {string} html
 * @returns {LiveFixtures | null}
 */
export function parseFixturesFromHtml(html) {
  const hasProgramme = /WEEKEND\s+FIXTURE\s+PROGRAMME/i.test(html);
  if (!hasProgramme) return null;

  const opponentMatch = html.match(/vs\s+([^<]+?)<\/span>/i);
  const opponent = opponentMatch?.[1]?.replace(/\s+/g, ' ').trim() || null;

  let date = null;
  const programmeH3 = html.match(
    /WEEKEND\s+FIXTURE\s+PROGRAMME[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/i,
  );
  if (programmeH3) {
    const lines = stripHtml(programmeH3[1])
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    date =
      lines.find((line) => !/^vs\s/i.test(line) && /\d/.test(line)) || null;
  }

  const imageMatch = html.match(
    /src="(https:\/\/www\.woodridge\.co\.za\/assets\/Sports\/Fixtures\/[^"]+\.png)"/i,
  );
  const timetableImageUrl = imageMatch?.[1] || null;

  let visitorInfo = null;
  const infoStart = html.search(/<h1[^>]*>\s*important info\s*<\/h1>/i);
  if (infoStart !== -1) {
    const infoChunk = html.slice(infoStart, infoStart + 4000);
    const infoEnd = infoChunk.search(/<h1[^>]*>\s*thank you\s*<\/h1>/i);
    const infoHtml = infoEnd === -1 ? infoChunk : infoChunk.slice(0, infoEnd);
    const text = stripHtml(infoHtml.replace(/<h1[^>]*>[\s\S]*?<\/h1>/i, ''));
    if (text) visitorInfo = text;
  }

  if (!opponent && !date && !timetableImageUrl) return null;

  return {
    sourceUrl: DERBY_PAGE_URL,
    opponent: opponent ? `vs ${opponent.replace(/^vs\s+/i, '')}` : null,
    date,
    timetableImageUrl,
    visitorInfo,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * @param {string} [url]
 */
export async function fetchFixturesFromWeb(url = DERBY_PAGE_URL) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'WoodridgeAssistant/1.0 (fixture-sync)' },
    });

    if (!response.ok) {
      console.warn('[Fixtures] Fetch failed with status:', response.status);
      return null;
    }

    const html = await response.text();
    return parseFixturesFromHtml(html);
  } catch (err) {
    console.warn('[Fixtures] Fetch error:', err instanceof Error ? err.message : err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Returns cached live fixtures, refreshing from the school site when stale.
 * @returns {Promise<LiveFixtures | null>}
 */
export async function getLiveFixtures() {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const data = await fetchFixturesFromWeb();
  cache = { data, fetchedAt: now };
  return data;
}

/**
 * @param {LiveFixtures | null} fixtures
 */
export function formatFixturesForPrompt(fixtures) {
  if (!fixtures) {
    return `=== LIVE WEEKEND FIXTURES (auto-fetched from official school page) ===
Source: ${DERBY_PAGE_URL}
Status: No home derby is currently published on the page, or the page could not be fetched.
Note: Tell the user to check the derby-days page directly or contact the sports department for confirmation.`;
  }

  const lines = [
    '=== LIVE WEEKEND FIXTURES (auto-fetched from official school page) ===',
    `Source: ${fixtures.sourceUrl}`,
    `Last fetched: ${fixtures.fetchedAt}`,
  ];

  if (fixtures.opponent) lines.push(`Opponent: ${fixtures.opponent}`);
  if (fixtures.date) lines.push(`Date: ${fixtures.date}`);
  if (fixtures.timetableImageUrl) {
    lines.push(`Full timetable image: ${fixtures.timetableImageUrl}`);
  }
  if (fixtures.visitorInfo) {
    lines.push(`Visitor info: ${fixtures.visitorInfo}`);
  }

  lines.push(
    'Note: Individual match times and team lists are on the timetable image — do not invent them. Always include the source page URL and timetable image URL when relevant.',
  );

  return lines.join('\n');
}

/** Visible for tests — resets in-memory cache. */
export function clearFixturesCache() {
  cache = null;
}
