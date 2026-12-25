// Shared by api/render.js (live pages) and scripts/snapshot.js (home page at build time).
export const API_ORIGIN = 'https://portfoliopawan-rosy.vercel.app'; // also in vercel.json

const escape = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function injectMeta(html, meta) {
  const tag = (attr, key, value) => (value ? `<meta ${attr}="${key}" content="${escape(value)}" />` : '');
  const head = [
    `<title>${escape(meta.title)}</title>`,
    tag('name', 'description', meta.description),
    meta.status === 404 ? tag('name', 'robots', 'noindex') : `<link rel="canonical" href="${escape(meta.url)}" />`,
    tag('property', 'og:type', meta.type),
    tag('property', 'og:title', meta.title),
    tag('property', 'og:description', meta.description),
    tag('property', 'og:url', meta.url),
    tag('property', 'og:image', meta.image),
    tag('name', 'twitter:card', meta.image ? 'summary_large_image' : 'summary'),
    // "<" is escaped so text can never close the script tag.
    meta.jsonLd ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ].filter(Boolean).join('\n    ');
  return html.replace(/<!-- seo:start -->[\s\S]*<!-- seo:end -->/, () => `<!-- seo:start -->
    ${head}
    <!-- seo:end -->`);
}
