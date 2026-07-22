import { getAnalyticsConfigStatus, logQuestionToSheet } from '../lib/logToSheet.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedSecret = process.env.ANALYTICS_TEST_SECRET?.trim();
  const providedSecret = typeof req.query.secret === 'string' ? req.query.secret : '';

  if (!expectedSecret) {
    return res.status(503).json({
      error: 'ANALYTICS_TEST_SECRET is not set on Vercel',
      hint: 'Add ANALYTICS_TEST_SECRET in Vercel env vars, redeploy, then open /api/analytics-test?secret=YOUR_VALUE',
    });
  }

  if (providedSecret !== expectedSecret) {
    return res.status(403).json({
      error: 'Wrong secret',
      hint: 'The ?secret= value in the URL must exactly match ANALYTICS_TEST_SECRET on Vercel',
    });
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
      messageNumber: 1,
      question: 'Analytics test row — safe to delete',
      reply: 'Test reply — safe to delete',
      origin: 'analytics-test',
      topic: 'general',
      kbGap: false,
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
