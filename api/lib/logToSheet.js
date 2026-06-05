import { google } from 'googleapis';
import { truncateForSheet } from './analyticsHelpers.js';

/** @param {'yes' | 'partial' | 'no' | boolean | undefined} kbGap */
export function normalizeKbGapForSheet(kbGap) {
  if (kbGap === true) return 'yes';
  if (kbGap === false || kbGap == null) return 'no';
  if (kbGap === 'yes' || kbGap === 'partial' || kbGap === 'no') return kbGap;
  return 'no';
}

/** @param {string | undefined} sessionId */
export function normalizeSessionId(sessionId) {
  if (typeof sessionId !== 'string') return 'unknown';
  const trimmed = sessionId.trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed;
  }
  return 'unknown';
}

function parseServiceAccountCredentials() {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (json) {
    try {
      const credentials = JSON.parse(json);
      if (credentials.private_key) {
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
      }
      return credentials;
    } catch (err) {
      console.error('[Analytics] GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON:', err.message);
      return null;
    }
  }

  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.trim();
  if (clientEmail && privateKey) {
    return {
      client_email: clientEmail,
      private_key: privateKey.replace(/\\n/g, '\n'),
    };
  }

  return null;
}

export function getAnalyticsConfigStatus() {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const credentials = parseServiceAccountCredentials();
  const sheetName = process.env.GOOGLE_SHEETS_TAB_NAME?.trim() || 'Sheet1';

  return {
    spreadsheetIdSet: Boolean(spreadsheetId),
    credentialsSet: Boolean(credentials),
    sheetName,
    ready: Boolean(spreadsheetId && credentials),
  };
}

/**
 * Append one chat exchange row to Google Sheets.
 * @param {{
 *   timestamp: string,
 *   sessionId: string,
 *   messageNumber: number,
 *   question: string,
 *   reply: string,
 *   origin: string — school page (referrer) when embedded; app host when opened directly on Vercel/localhost
 *   topic: string,
 *   kbGap: 'yes' | 'partial' | 'no' | boolean,
 * }} row
 */
export async function logQuestionToSheet({
  timestamp,
  sessionId,
  messageNumber,
  question,
  reply,
  origin,
  topic,
  kbGap,
}) {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const sheetName = process.env.GOOGLE_SHEETS_TAB_NAME?.trim() || 'Sheet1';
  const credentials = parseServiceAccountCredentials();

  if (!spreadsheetId || !credentials) {
    const status = getAnalyticsConfigStatus();
    console.warn('[Analytics] Skipped — not configured:', status);
    return { ok: false, reason: 'not_configured', status };
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:H`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[
        timestamp,
        sessionId,
        messageNumber,
        question,
        truncateForSheet(reply),
        origin,
        topic,
        normalizeKbGapForSheet(kbGap),
      ]],
    },
  });

  console.log('[Analytics] Row logged to sheet:', sheetName, { topic, kbGap });
  return { ok: true };
}
