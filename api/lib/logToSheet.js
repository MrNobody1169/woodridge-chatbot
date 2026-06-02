import { google } from 'googleapis';

/** @param {string | undefined} sessionId */
export function normalizeSessionId(sessionId) {
  if (typeof sessionId !== 'string') return 'unknown';
  const trimmed = sessionId.trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed;
  }
  return 'unknown';
}

/**
 * Append one question row to Google Sheets. No-op if env vars are missing.
 * @param {{ timestamp: string, sessionId: string, question: string, origin: string }} row
 */
export async function logQuestionToSheet({ timestamp, sessionId, question, origin }) {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const sheetName = process.env.GOOGLE_SHEETS_TAB_NAME || 'Sheet1';

  if (!spreadsheetId || !serviceAccountJson) {
    console.warn('Analytics skipped: GOOGLE_SHEETS_SPREADSHEET_ID or GOOGLE_SERVICE_ACCOUNT_JSON not set');
    return;
  }

  let credentials;
  try {
    credentials = JSON.parse(serviceAccountJson);
  } catch {
    console.error('Analytics failed: GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON');
    return;
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:D`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[timestamp, sessionId, question, origin]],
    },
  });
}
