import { SCHOOL_WEBSITE } from './branding.js';

export const DERBY_PAGE_URL = `${SCHOOL_WEBSITE}/sport/derby-days`;

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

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
 * Demo fixtures — sample home derby data (no external scrape).
 * @returns {Promise<LiveFixtures>}
 */
export async function getLiveFixtures() {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const data = {
    sourceUrl: DERBY_PAGE_URL,
    opponent: 'Bayview High (demo opponent)',
    date: 'Saturday (this weekend home derby)',
    timetableImageUrl: `${SCHOOL_WEBSITE}/sport/weekend-timetable.png`,
    visitorInfo:
      'Visitors welcome from 07:45. Cafe and tuck shop open. Parking on the lower field road. Full match times and teams are on the weekend timetable image.',
    fetchedAt: new Date().toISOString(),
  };

  cache = { data, fetchedAt: now };
  return data;
}

/**
 * @param {LiveFixtures | null} fixtures
 */
export function formatFixturesForPrompt(fixtures) {
  if (!fixtures) {
    return `=== LIVE WEEKEND FIXTURES ===
Source: ${DERBY_PAGE_URL}
Status: No home derby is currently published.
Note: Tell the user to check the derby-days page or contact the sports department.`;
  }

  const lines = [
    '=== LIVE WEEKEND FIXTURES ===',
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
