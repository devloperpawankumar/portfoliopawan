import { API_URL } from '../config';

// Set when the owner signs in to the admin, so their own visits are not counted.
export const OWNER_KEY = 'portfolio-owner';

let arrived = false;
let lastView = '';

export function track(kind: 'view' | 'cv', key = '') {
  if (kind === 'view') {
    if (key === lastView) return;
    lastView = key;
  }
  // Only the first page of a visit says where the visitor came from.
  let source: string | undefined;
  if (kind === 'view' && !arrived) {
    arrived = true;
    let from = new URLSearchParams(location.search).get('utm_source') ?? '';
    if (!from && document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host !== location.hostname) from = host;
    }
    source = from;
  }
  try {
    if (localStorage.getItem(OWNER_KEY) || navigator.doNotTrack === '1') return;
  } catch {
    // Storage can be blocked; count the visit anyway.
  }
  fetch(`${API_URL}/api/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, path: location.pathname, source }),
    keepalive: true,
  }).catch(() => {});
}
