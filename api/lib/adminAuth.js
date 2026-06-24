/** @param {import('http').IncomingMessage} req */
export function isAdminAuthorized(req) {
  const secret = process.env.SOURCES_ADMIN_SECRET?.trim();
  if (!secret) return false;

  const header = req.headers['x-admin-key'];
  if (typeof header === 'string' && header.trim() === secret) return true;

  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth === `Bearer ${secret}`) return true;

  return false;
}

export function adminNotConfiguredResponse(res) {
  return res.status(503).json({
    error: 'admin_not_configured',
    message: 'Custom sources admin is not configured. Set SOURCES_ADMIN_SECRET on the server.',
  });
}

export function adminUnauthorizedResponse(res) {
  return res.status(401).json({
    error: 'unauthorized',
    message: 'Invalid or missing admin key.',
  });
}
