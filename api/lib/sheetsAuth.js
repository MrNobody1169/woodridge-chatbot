import { google } from 'googleapis';

export function parseServiceAccountCredentials() {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (json) {
    try {
      const credentials = JSON.parse(json);
      if (credentials.private_key) {
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
      }
      return credentials;
    } catch (err) {
      console.error('[Sheets] GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON:', err.message);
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

export function getSpreadsheetId() {
  return process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim() || null;
}

export function isSheetsConfigured() {
  return Boolean(getSpreadsheetId() && parseServiceAccountCredentials());
}

/** @returns {Promise<import('googleapis').sheets_v4.Sheets | null>} */
export async function getSheetsClient() {
  const spreadsheetId = getSpreadsheetId();
  const credentials = parseServiceAccountCredentials();
  if (!spreadsheetId || !credentials) return null;

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
}
