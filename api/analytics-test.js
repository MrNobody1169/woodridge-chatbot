import { getAnalyticsConfigStatus, logQuestionToSheet } from './lib/logToSheet.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedSecret = process.env.ANALYTICS_TEST_SECRET?.trim();
  const providedSecret = typeof req.query.secret === 'string' ? req.query.secret : '';

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const status = getAnalyticsConfigStatus();

  if (!status.ready) {
    return res.status(500).json({
      ok: false,
      error: 'Analytics env vars are missing or invalid',
      status,
    });
  }

  try {
    const result = await logQuestionToSheet({
      timestamp: new Date().toISOString(),
      sessionId: '00000000-0000-0000-0000-000000000001',
      question: 'Analytics test row — safe to delete',
      origin: 'analytics-test',
    });

    return res.status(200).json({
      ok: true,
      message: 'Test row appended. Check your Google Sheet.',
      result,
      status,
    });
  } catch (err) {
    console.error('[Analytics] Test failed:', err);
    return res.status(500).json({
      ok: false,
      error: err.message,
      status,
    });
  }
}
