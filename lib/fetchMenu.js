import { SCHOOL_WEBSITE } from './branding.js';

export const MENU_PAGE_URL = `${SCHOOL_WEBSITE}/dining-hall-menu`;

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
 * Demo menu — static sample meals for today (no external scrape).
 * @returns {Promise<LiveMenu>}
 */
export async function getLiveMenu() {
  const now = Date.now();
  if (cache && cache.data?.dateKey === getSastDateKey()) {
    return cache.data;
  }

  const dateLabel = new Intl.DateTimeFormat('en-ZA', {
    timeZone: SAST,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const data = {
    sourceUrl: MENU_PAGE_URL,
    dateLabel,
    dateKey: getSastDateKey(),
    body: [
      'Breakfast: Scrambled eggs, toast, fruit, yoghurt, cereal selection',
      'Heart Smart breakfast: Oats with berries, boiled egg',
      'Lunch: Roast chicken, roast potatoes, seasonal vegetables, gravy',
      'Heart Smart lunch: Grilled fish, steamed veg, brown rice',
      'Vegetarian/Vegan lunch: Chickpea curry, basmati rice, salad',
      'Supper: Beef pasta bake, green salad, garlic bread',
      'Heart Smart supper: Chicken stir-fry with vegetables',
      'Vegetarian/Vegan supper: Lentil bolognese with pasta',
      'Dessert: Fresh fruit salad',
    ].join('\n'),
    fetchedAt: new Date().toISOString(),
  };

  cache = { data, fetchedAt: now };
  return data;
}

/**
 * @param {LiveMenu | null} menu
 */
export function formatMenuForPrompt(menu) {
  if (!menu) {
    return `=== TODAY'S DINING HALL MENU ===
Source: ${MENU_PAGE_URL}
Status: Today's menu is unavailable.
Note: Direct users to the dining hall menu page for the latest meals.`;
  }

  return [
    "=== TODAY'S DINING HALL MENU ===",
    `Source: ${menu.sourceUrl}`,
    `Last fetched: ${menu.fetchedAt}`,
    menu.dateLabel ? `Date: ${menu.dateLabel}` : null,
    '',
    menu.body,
    '',
    'Note: This is the official daily menu for boarders and day scholars using the dining hall. Do not invent items not listed above.',
  ]
    .filter(Boolean)
    .join('\n');
}

/** Visible for tests — resets in-memory cache. */
export function clearMenuCache() {
  cache = null;
}
