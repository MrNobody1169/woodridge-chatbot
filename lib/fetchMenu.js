export const MENU_PAGE_URL =
  'https://www.woodridge.co.za/content/dining-hall-menu';

/** Re-fetch same-day menu after this interval (typo fixes, rare updates). */
const SAME_DAY_CACHE_TTL_MS = 4 * 60 * 60 * 1000;
/** When the page still shows yesterday's date, retry at most this often. */
const STALE_DATE_RETRY_MS = 30 * 60 * 1000;
/** After a failed fetch, wait before trying again. */
const FAILED_CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;

const SAST = 'Africa/Johannesburg';

/**
 * @typedef {Object} LiveMenu
 * @property {string} sourceUrl
 * @property {string | null} dateLabel
 * @property {string | null} dateKey
 * @property {string | null} body
 * @property {string} fetchedAt
 */

/** @type {{ data: LiveMenu | null; fetchedAt: number } | null} */
let cache = null;

/**
 * @param {Date} [date]
 */
export function getSastDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SAST,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * @param {string | null | undefined} dateLabel
 */
export function parseMenuDateKey(dateLabel) {
  if (!dateLabel) return null;

  const cleaned = dateLabel.replace(/:$/, '').trim();
  const withoutWeekday = cleaned.replace(/^[A-Za-z]+,\s*/, '');
  const parsed = Date.parse(`${withoutWeekday} 12:00:00 GMT+0200`);
  if (Number.isNaN(parsed)) return null;

  return getSastDateKey(new Date(parsed));
}

/**
 * @param {LiveMenu | null | undefined} menu
 * @param {Date} [now]
 */
export function isMenuForToday(menu, now = new Date()) {
  const menuKey = menu?.dateKey ?? parseMenuDateKey(menu?.dateLabel);
  return menuKey !== null && menuKey === getSastDateKey(now);
}

/**
 * @param {{ data: LiveMenu | null; fetchedAt: number }} entry
 * @param {number} now
 */
function isCacheEntryFresh(entry, now) {
  const age = now - entry.fetchedAt;

  if (!entry.data) {
    return age < FAILED_CACHE_TTL_MS;
  }

  if (isMenuForToday(entry.data, new Date(now))) {
    return age < SAME_DAY_CACHE_TTL_MS;
  }

  return age < STALE_DATE_RETRY_MS;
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
 * @returns {LiveMenu | null}
 */
export function parseMenuFromHtml(html) {
  const blockMatch = html.match(
    /<div class="contentBlock-text">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i,
  );
  if (!blockMatch) return null;

  const text = stripHtml(blockMatch[1]);
  if (!text || !/Menu:/i.test(text)) return null;

  const dateMatch = text.match(/Menu:\s*([^\n]+)/i);
  const dateLabel = dateMatch?.[1]?.replace(/:$/, '').trim() || null;
  const dateKey = parseMenuDateKey(dateLabel);

  const body = text
    .replace(/^Menu:[^\n]*\n?/i, '')
    .replace(/\s+&nbsp;(\s+&nbsp;)*/g, ' ')
    .trim();

  if (!dateLabel && !body) return null;

  return {
    sourceUrl: MENU_PAGE_URL,
    dateLabel,
    dateKey,
    body,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * @param {string} [url]
 */
export async function fetchMenuFromWeb(url = MENU_PAGE_URL) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'WoodridgeAssistant/1.0 (menu-sync)' },
    });

    if (!response.ok) {
      console.warn('[Menu] Fetch failed with status:', response.status);
      return null;
    }

    const html = await response.text();
    return parseMenuFromHtml(html);
  } catch (err) {
    console.warn('[Menu] Fetch error:', err instanceof Error ? err.message : err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Returns cached live menu, refreshing when the calendar day changes (SAST),
 * the page date no longer matches today, or the cache entry expires.
 * @returns {Promise<LiveMenu | null>}
 */
export async function getLiveMenu() {
  const now = Date.now();
  if (cache && isCacheEntryFresh(cache, now)) {
    return cache.data;
  }

  const data = await fetchMenuFromWeb();
  cache = { data, fetchedAt: now };
  return data;
}

/**
 * @param {LiveMenu | null} menu
 */
export function formatMenuForPrompt(menu) {
  if (!menu) {
    return `=== TODAY'S DINING HALL MENU (auto-fetched from official school page) ===
Source: ${MENU_PAGE_URL}
Status: Today's menu could not be fetched from the page.
Note: Direct users to the dining hall menu page for the latest meals.`;
  }

  const forToday = isMenuForToday(menu);

  const lines = [
    "=== TODAY'S DINING HALL MENU (auto-fetched from official school page) ===",
    `Source: ${menu.sourceUrl}`,
    `Last fetched: ${menu.fetchedAt}`,
  ];

  if (menu.dateLabel) lines.push(`Date: ${menu.dateLabel}`);
  if (!forToday) {
    lines.push(
      `Status: The school page has not yet been updated for today (${getSastDateKey()} SAST). The meals below are from the last published menu — tell the user to check ${MENU_PAGE_URL} for today's menu.`,
    );
  }
  if (menu.body) lines.push('', menu.body);

  lines.push(
    '',
    forToday
      ? 'Note: This is the official daily menu for boarders and day scholars using the dining hall. Meal times and dietary options (Heart Smart, Vegetarian/Vegan) are in the knowledge base. Do not invent items not listed above.'
      : 'Note: Do not present the meals above as confirmed for today until the page date matches. Meal times and dietary options are in the knowledge base.',
  );

  return lines.join('\n');
}

/** Visible for tests — resets in-memory cache. */
export function clearMenuCache() {
  cache = null;
}
