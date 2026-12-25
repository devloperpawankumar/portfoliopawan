// What visitors can see: published items only, without private settings or article bodies.
const schema = require('./schema')

const PRIVATE_SETTINGS = ['notifyEmail']

const readingMinutes = (html) =>
  Math.max(1, Math.round(String(html ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 220))

const today = () => new Date().toISOString().slice(0, 10)

// Older entries may predate a field, so every declared field is always sent.
const EMPTY = { boolean: false, number: null, list: [], lines: [], refs: [], repeater: [] }
const complete = (fields, data) => ({
  ...Object.fromEntries(fields.map((f) => [f.name, EMPTY[f.type] !== undefined ? EMPTY[f.type] : ''])),
  ...data,
})
const settingFields = schema.settings.flatMap((g) => g.fields)

// An article dated in the future stays hidden until that day.
const isLive = (item) => item.published && !(item.type === 'posts' && item.data.publishedAt > today())

function summarisePost({ body, ...post }) {
  return { ...post, readingMinutes: readingMinutes(body) }
}

async function publicContent(store) {
  const [settings, items, mediaAlt] = await Promise.all([store.getSettings(), store.listItems(), store.mediaAlts()])
  const collections = Object.fromEntries(Object.keys(schema.collections).map((key) => [key, []]))
  for (const item of items.filter(isLive)) {
    const definition = schema.collections[item.type]
    if (!definition) continue // kept from an earlier version
    const entry = { id: item.id, ...complete(definition.fields, item.data) }
    collections[item.type].push(item.type === 'posts' ? summarisePost(entry) : entry)
  }
  collections.posts.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))
  const visible = Object.fromEntries(Object.entries(complete(settingFields, settings)).filter(([key]) => !PRIVATE_SETTINGS.includes(key)))
  return { settings: visible, collections, mediaAlt }
}

async function publicPost(store, slug) {
  const item = await store.findBySlug('posts', slug)
  if (!item || !isLive(item)) return null
  return { id: item.id, ...item.data, readingMinutes: readingMinutes(item.data.body) }
}

// Title, description and image for one address, used for search engines and link previews.
async function pageMeta(store, path) {
  const s = await store.getSettings()
  const site = (s.siteUrl || '').replace(/\/$/, '')
  const absolute = (url) => (!url ? '' : /^https?:\/\//.test(url) ? url : `${site}${url.startsWith('/') ? '' : '/'}${url}`)
  const meta = (title, description, image, extra = {}) => ({
    status: 200, title, description: String(description || '').replace(/\s+/g, ' ').slice(0, 200),
    image: absolute(image || s.ogImage || s.heroImage || s.aboutImage), url: `${site}${path}`, type: 'website', ...extra,
  })

  const [, section, slug] = path.split('/')
  if (path === '/') {
    return meta(s.siteTitle, s.siteDescription, '', {
      jsonLd: {
        '@context': 'https://schema.org', '@type': 'Person', name: s.heroName, jobTitle: s.heroRole,
        url: site, sameAs: (s.socialLinks || []).map((l) => l.url).filter((u) => /^https?:/.test(u)),
      },
    })
  }
  if (path === '/projects') return meta(`Projects | ${s.heroName}`, s.siteDescription)
  if (path === '/blog') return meta(`Blog | ${s.heroName}`, s.siteDescription)

  if (section === 'projects' && slug) {
    const p = await store.findBySlug('projects', slug)
    if (p?.published) return meta(`${p.data.title} | ${s.heroName}`, p.data.description, p.data.image)
  }
  if (section === 'blog' && slug) {
    const p = await publicPost(store, slug)
    if (p) {
      return meta(p.seoTitle || `${p.title} | ${s.heroName}`, p.seoDescription || p.excerpt, p.cover, {
        type: 'article',
        jsonLd: {
          '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title,
          datePublished: p.publishedAt || undefined, image: absolute(p.cover) || undefined,
          author: { '@type': 'Person', name: s.heroName },
        },
      })
    }
  }
  return { ...meta(`Page not found | ${s.heroName}`, ''), status: 404 }
}

async function sitemap(store) {
  const [s, items] = await Promise.all([store.getSettings(), store.listItems()])
  const site = (s.siteUrl || '').replace(/\/$/, '')
  const paths = ['/', '/projects', '/blog', ...items.filter((i) => isLive(i) && ['projects', 'posts'].includes(i.type) && i.data.slug)
    .map((i) => `/${i.type === 'posts' ? 'blog' : 'projects'}/${i.data.slug}`)]
  const escape = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${escape(site + p)}</loc></url>`).join('\n')}
</urlset>
`
}

module.exports = { publicContent, publicPost, pageMeta, sitemap }
