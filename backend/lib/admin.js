// Signed-in routes. app.js applies the session and CSRF checks before these run.
const express = require('express')
const { report } = require('./analytics')
const schema = require('./schema')
const media = require('./media')
const { cleanFields, slugify, ValidationError } = require('./validate')

const page = (value) => Math.max(1, Math.min(1000, parseInt(value, 10) || 1))
const settingFields = schema.settings.flatMap((g) => g.fields)

function adminRoutes({ store, auth }) {
  const admin = express.Router()
  admin.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })

  const log = (action, type, title) =>
    store.addActivity({ action, type, title: String(title ?? '').slice(0, 120) })
      .catch((err) => console.error('Activity not saved:', err.message))

  admin.get('/me', (req, res) => res.json({ email: req.admin.user.email, csrf: req.admin.session.csrf }))
  admin.post('/logout', async (req, res) => {
    await auth.logout(req, res)
    res.sendStatus(204)
  })
  admin.post('/password', async (req, res) => {
    const problem = await auth.changePassword(req, req.body?.current ?? '', req.body?.next ?? '')
    if (problem) return res.status(400).json({ message: problem })
    log('changed', 'account', 'Password')
    res.sendStatus(204)
  })

  admin.get('/schema', (req, res) => res.json(schema))

  admin.get('/overview', async (req, res) => {
    const [items, messages, totalMessages, activity, settings] = await Promise.all([
      Promise.all(Object.keys(schema.collections).map((type) => store.listItems(type))),
      store.listMessages({ limit: 5 }), store.countMessages(), store.listActivity(), store.getSettings(),
    ])
    const byType = Object.fromEntries(Object.keys(schema.collections).map((type, i) => [type, items[i]]))
    const counts = Object.fromEntries(Object.entries(byType).map(([type, list]) =>
      [type, { total: list.length, published: list.filter((i) => i.published).length }]))

    const issues = []
    const check = (ok, text, view) => { if (!ok) issues.push({ text, view }) }
    check(settings.heroImage || settings.aboutImage, 'No profile photo yet', 'settings')
    check(settings.resumeFile, 'No resume uploaded', 'settings')
    check(settings.siteDescription, 'No website description for search engines', 'settings')
    check((settings.socialLinks || []).some((l) => l.platform === 'GitHub'), 'No GitHub link', 'settings')
    for (const p of byType.projects.filter((p) => p.published)) {
      check(p.data.image, `"${p.data.title}" has no cover image`, 'projects')
    }
    for (const e of byType.experience.filter((e) => e.published)) {
      check(e.data.startDate, `Experience at ${e.data.company} has no start date`, 'experience')
    }
    res.json({ counts, messages: { total: totalMessages, unread: messages.unread, latest: messages.items }, activity, issues })
  })

  // ---- settings ----

  admin.get('/settings', async (req, res) => res.json(await store.getSettings()))
  admin.put('/settings', async (req, res) => {
    // Fields from earlier versions are kept, so rolling back stays possible.
    const saved = await store.saveSettings({ ...(await store.getSettings()), ...cleanFields(settingFields, req.body) })
    log('updated', 'settings', 'Site settings')
    res.json(saved)
  })

  // ---- content ----

  const collection = (req, res, next) => {
    if (!Object.hasOwn(schema.collections, req.params.type)) return res.sendStatus(404)
    req.collection = schema.collections[req.params.type]
    next()
  }

  async function itemFrom(req, id) {
    const { fields, slugFrom } = req.collection
    const data = cleanFields(fields, req.body?.data)

    for (const field of fields) {
      const ids = field.type === 'ref' ? [data[field.name]] : field.type === 'refs' ? data[field.name] : []
      for (const ref of ids.filter(Boolean)) {
        if (!(await store.getItem(field.ref, ref))) {
          throw new ValidationError(`${field.label}: that choice no longer exists`, field.name)
        }
      }
    }

    if (slugFrom) {
      const typed = data.slug
      const base = typed || slugify(data[slugFrom]) || 'item'
      let slug = base
      for (let n = 2; ; n += 1) {
        const other = await store.findBySlug(req.params.type, slug)
        if (!other || other.id === id) break
        if (typed) throw new ValidationError('That web address is already used', 'slug')
        slug = `${base}-${n}`
      }
      data.slug = slug
    }
    // A published article always has a date.
    if (req.params.type === 'posts' && !data.publishedAt && req.body?.published !== false) {
      data.publishedAt = new Date().toISOString().slice(0, 10)
    }
    return { data, published: req.body?.published !== false }
  }

  const titleOf = (req, item) => item.data[req.collection.titleField] || item.data.type

  admin.get('/items/:type', collection, async (req, res) => {
    res.json(await store.listItems(req.params.type))
  })
  // Visitors see a popup again only after the item was changed and saved.
  const stamp = ({ data, published }, previous) => {
    if (data.popup) {
      const { popupAt, ...before } = previous?.data ?? {}
      const same = popupAt && JSON.stringify(cleanFields(schema.collections[previous.type].fields, before)) === JSON.stringify(data)
      data.popupAt = same ? popupAt : new Date().toISOString()
    }
    return { data, published }
  }

  admin.post('/items/:type', collection, async (req, res) => {
    const item = await store.createItem(req.params.type, stamp(await itemFrom(req)), req.collection.newOnTop)
    log('created', req.params.type, titleOf(req, item))
    res.status(201).json(item)
  })
  admin.put('/items/:type/order', collection, async (req, res) => {
    if (!Array.isArray(req.body?.ids)) return res.status(400).json({ message: 'ids must be a list' })
    await store.reorderItems(req.params.type, req.body.ids.map(String))
    log('reordered', req.params.type, req.collection.label)
    res.sendStatus(204)
  })
  admin.put('/items/:type/:id', collection, async (req, res) => {
    const previous = await store.getItem(req.params.type, req.params.id)
    const item = await store.updateItem(req.params.type, req.params.id, stamp(await itemFrom(req, req.params.id), previous))
    if (!item) return res.sendStatus(404)
    log('updated', req.params.type, titleOf(req, item))
    res.json(item)
  })
  admin.delete('/items/:type/:id', collection, async (req, res) => {
    const item = await store.getItem(req.params.type, req.params.id)
    if (!item) return res.sendStatus(404)
    await store.deleteItem(req.params.type, item.id)
    log('deleted', req.params.type, titleOf(req, item))
    res.sendStatus(204)
  })

  // ---- messages ----

  admin.get('/messages', async (req, res) => {
    res.json(await store.listMessages({
      q: String(req.query.q || '').slice(0, 100),
      unread: req.query.unread === 'true',
      page: page(req.query.page),
      limit: 20,
    }))
  })
  admin.patch('/messages/:id', async (req, res) => {
    await store.markMessage(req.params.id, Boolean(req.body?.read))
    res.sendStatus(204)
  })
  admin.delete('/messages/:id', async (req, res) => {
    await store.deleteMessage(req.params.id)
    log('deleted', 'messages', 'A message')
    res.sendStatus(204)
  })

  // ---- media library ----

  // Vercel rejects request bodies over 4.5 MB.
  const raw = express.raw({ type: media.TYPES, limit: '4mb' })
  const fileFrom = (req) => {
    const contentType = String(req.headers['content-type'])
    if (!Buffer.isBuffer(req.body) || !media.isAllowed(contentType, req.body)) {
      throw new ValidationError('Upload a JPG, PNG, WEBP, GIF or PDF file.')
    }
    return { buffer: req.body, contentType, filename: String(req.query.filename || 'file').slice(0, 120) }
  }

  // Where a file is used: titles of the items and settings that mention its address.
  async function usage(url) {
    const [settings, ...lists] = await Promise.all([
      store.getSettings(), ...Object.keys(schema.collections).map((type) => store.listItems(type)),
    ])
    const uses = (value) => JSON.stringify(value).includes(url)
    const found = lists.flat().filter((i) => uses(i.data)).map((i) =>
      `${schema.collections[i.type].label}: ${i.data[schema.collections[i.type].titleField] || i.id}`)
    return uses(settings) ? ['Site settings', ...found] : found
  }

  // The copy on the image host. A failure here must not undo the change the admin made.
  const discard = (publicId) =>
    media.removeFile(publicId).catch((err) => console.error('Could not remove the stored file:', err.message))

  // Points every mention of a replaced file at its new address.
  async function relink(from, to) {
    const swap = (value) => JSON.parse(JSON.stringify(value).split(from).join(to))
    const settings = await store.getSettings()
    if (JSON.stringify(settings).includes(from)) await store.saveSettings(swap(settings))
    for (const type of Object.keys(schema.collections)) {
      for (const item of await store.listItems(type)) {
        if (JSON.stringify(item.data).includes(from)) {
          await store.updateItem(type, item.id, { data: swap(item.data), published: item.published })
        }
      }
    }
  }

  admin.get('/analytics', async (req, res) => {
    res.json(await report(store, { period: String(req.query.period || ''), at: String(req.query.at || '') }))
  })

  admin.get('/media', async (req, res) => {
    res.json(await store.listMedia({ q: String(req.query.q || '').slice(0, 100), page: page(req.query.page), limit: 24 }))
  })
  admin.post('/media', raw, async (req, res) => {
    const saved = await store.createMedia(await media.storeFile(fileFrom(req)))
    log('uploaded', 'media', saved.filename)
    res.status(201).json(saved)
  })
  admin.put('/media/:id/file', raw, async (req, res) => {
    const before = await store.getMedia(req.params.id)
    if (!before) return res.sendStatus(404)
    const oldPublicId = await store.getMediaPublicId(before.id)
    const fields = await media.storeFile(fileFrom(req))
    // A new address, because browsers cache files for a long time.
    if (fields.data) fields.url = `/api/media/${before.id}?v=${Date.now()}`
    const after = await store.updateMedia(before.id, fields)
    await relink(before.url, after.url)
    await discard(oldPublicId)
    log('replaced', 'media', after.filename)
    res.json(after)
  })
  admin.patch('/media/:id', async (req, res) => {
    const saved = await store.updateMedia(req.params.id, { alt: String(req.body?.alt ?? '').slice(0, 300) })
    if (!saved) return res.sendStatus(404)
    res.json(saved)
  })
  admin.get('/media/:id/usage', async (req, res) => {
    const file = await store.getMedia(req.params.id)
    if (!file) return res.sendStatus(404)
    res.json(await usage(file.url))
  })
  admin.delete('/media/:id', async (req, res) => {
    const file = await store.getMedia(req.params.id)
    if (!file) return res.sendStatus(404)
    const uses = await usage(file.url)
    if (uses.length && req.query.force !== 'true') {
      return res.status(409).json({ message: 'This file is in use.', uses })
    }
    const publicId = await store.getMediaPublicId(file.id)
    await store.deleteMedia(file.id)
    await discard(publicId)
    log('deleted', 'media', file.filename)
    res.sendStatus(204)
  })

  return admin
}

module.exports = adminRoutes
