import { randomUUID } from 'crypto';
import { getSheetsClient, getSpreadsheetId, isSheetsConfigured } from './sheetsAuth.js';

export const CUSTOM_SOURCES_TAB =
  process.env.GOOGLE_SHEETS_SOURCES_TAB?.trim() || 'CustomSources';

const HEADERS = [
  'id',
  'title',
  'type',
  'body',
  'source_url',
  'active',
  'created_at',
  'updated_at',
];

const MAX_BODY_LENGTH = 12000;

/**
 * @typedef {Object} CustomSource
 * @property {string} id
 * @property {string} title
 * @property {'text' | 'url'} type
 * @property {string} body
 * @property {string | null} sourceUrl
 * @property {boolean} active
 * @property {string} createdAt
 * @property {string} updatedAt
 */

function tabRange(suffix = '') {
  return `'${CUSTOM_SOURCES_TAB}'!${suffix}`;
}

/** @param {unknown[]} row */
function rowToSource(row) {
  const [id, title, type, body, sourceUrl, active, createdAt, updatedAt] = row;
  if (!id || active === 'no' || active === 'false') return null;

  return {
    id: String(id),
    title: String(title || '').trim(),
    type: type === 'url' ? 'url' : 'text',
    body: String(body || '').trim(),
    sourceUrl: sourceUrl ? String(sourceUrl).trim() : null,
    active: true,
    createdAt: String(createdAt || ''),
    updatedAt: String(updatedAt || ''),
  };
}

export function getCustomSourcesStoreStatus() {
  return {
    sheetsConfigured: isSheetsConfigured(),
    tabName: CUSTOM_SOURCES_TAB,
    ready: isSheetsConfigured(),
  };
}

/** @returns {Promise<CustomSource[]>} */
export async function listCustomSources() {
  if (!isSheetsConfigured()) return [];

  const sheets = await getSheetsClient();
  const spreadsheetId = getSpreadsheetId();
  if (!sheets || !spreadsheetId) return [];

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: tabRange('A:H'),
    });

    const rows = response.data.values || [];
    if (rows.length <= 1) return [];

    return rows
      .slice(1)
      .map(rowToSource)
      .filter(Boolean);
  } catch (err) {
    console.warn('[CustomSources] Failed to list:', err instanceof Error ? err.message : err);
    return [];
  }
}

/**
 * @param {{ title: string, type: 'text' | 'url', body: string, sourceUrl?: string | null }} input
 */
export async function addCustomSource({ title, type, body, sourceUrl = null }) {
  if (!isSheetsConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }

  const sheets = await getSheetsClient();
  const spreadsheetId = getSpreadsheetId();
  if (!sheets || !spreadsheetId) {
    return { ok: false, reason: 'not_configured' };
  }

  const now = new Date().toISOString();
  const id = randomUUID();
  const trimmedBody = body.slice(0, MAX_BODY_LENGTH);

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: tabRange('A:H'),
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[
        id,
        title.trim().slice(0, 200),
        type,
        trimmedBody,
        sourceUrl?.trim() || '',
        'yes',
        now,
        now,
      ]],
    },
  });

  return {
    ok: true,
    source: {
      id,
      title: title.trim(),
      type,
      body: trimmedBody,
      sourceUrl: sourceUrl?.trim() || null,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  };
}

/** @param {string} id */
export async function deactivateCustomSource(id) {
  if (!isSheetsConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }

  const sheets = await getSheetsClient();
  const spreadsheetId = getSpreadsheetId();
  if (!sheets || !spreadsheetId) {
    return { ok: false, reason: 'not_configured' };
  }

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: tabRange('A:H'),
  });

  const rows = response.data.values || [];
  const rowIndex = rows.findIndex((row, index) => index > 0 && row[0] === id);
  if (rowIndex === -1) {
    return { ok: false, reason: 'not_found' };
  }

  const sheetRow = rowIndex + 1;
  const now = new Date().toISOString();

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: tabRange(`F${sheetRow}:H${sheetRow}`),
    valueInputOption: 'RAW',
    requestBody: {
      values: [['no', rows[rowIndex][6] || now, now]],
    },
  });

  return { ok: true };
}

/** Ensures the CustomSources tab exists with headers (idempotent). */
export async function ensureCustomSourcesTab() {
  if (!isSheetsConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }

  const sheets = await getSheetsClient();
  const spreadsheetId = getSpreadsheetId();
  if (!sheets || !spreadsheetId) {
    return { ok: false, reason: 'not_configured' };
  }

  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const exists = meta.data.sheets?.some(
    (sheet) => sheet.properties?.title === CUSTOM_SOURCES_TAB,
  );

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: CUSTOM_SOURCES_TAB } } }],
      },
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: tabRange('A1:H1'),
      valueInputOption: 'RAW',
      requestBody: { values: [HEADERS] },
    });
  }

  return { ok: true };
}
