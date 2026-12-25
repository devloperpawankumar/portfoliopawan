// Returns the app's HTML with the right title and preview tags for the address asked for,
// because link previews and many crawlers do not run JavaScript.
import { API_ORIGIN, injectMeta } from '../seo.js';

export default async function handler(req, res) {
  const path = String(req.query.path || '/').replace(/\/+$/, '') || '/';
  const host = req.headers.host;
  const [html, meta] = await Promise.all([
    fetch(`https://${host}/index.html`).then((r) => r.text()),
    fetch(`${API_ORIGIN}/api/seo?path=${encodeURIComponent(path)}`, { signal: AbortSignal.timeout(5000) })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ]);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600');
  res.status(meta?.status ?? 200).send(meta ? injectMeta(html, meta) : html);
}
