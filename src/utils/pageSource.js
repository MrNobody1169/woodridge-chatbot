/**
 * Where the user is actually using the chat (for analytics).
 * Embed on woodridge.co.za → parent page from document.referrer.
 * Direct on Vercel / localhost → this app's hostname.
 */
export function getPageSource() {
  try {
    const ref = document.referrer?.trim();
    if (ref) {
      const { hostname, pathname } = new URL(ref);
      const path = pathname && pathname !== '/' ? pathname : '';
      return `${hostname}${path}`.slice(0, 300);
    }
  } catch {
    /* ignore invalid referrer */
  }

  const host = window.location?.hostname;
  if (host) {
    const port = window.location.port;
    return port ? `${host}:${port}` : host;
  }

  return 'unknown';
}
