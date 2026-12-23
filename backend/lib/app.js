const express = require('express')
const cors = require('cors')
const schema = require('./schema')
const auth = require('./auth')
const media = require('./media')
const { cleanFields, ValidationError } = require('./validate')

const DEFAULT_ORIGINS = 'https://pawanportfolio-plum.vercel.app,http://localhost:5173'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function createApp({ store, sendMail }) {
  const app = express()
  app.set('trust proxy', 1)

  const origins = (process.env.ALLOWED_ORIGINS || DEFAULT_ORIGINS)
    .split(',').map((o) => o.trim().replace(/\/$/, ''))
  app.use(cors({ origin: origins, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }))
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    next()
  })
  app.use(express.json({ limit: '200kb' }))

  const db = async (req, res, next) => {
    try {
      await store.connect()
    } catch (err) {
      console.error('Database connection failed:', err.message)
      const reason = process.env.MONGODB_URI
        ? 'The server cannot connect to the database. Check MONGODB_URI and Atlas Network Access.'
        : 'MONGODB_URI is not set on the server.'
      return res.status(503).json({ message: reason })
    }
    next()
  }

  const limit = (name, max, windowMs) => async (req, res, next) => {
    if ((await store.hit(`${name}:${req.ip}`, windowMs)) > max) {
      return res.status(429).json({ message: 'Too many attempts. Please try again later.' })
    }
    next()
  }

  app.get('/', (req, res) => res.send('welcome it is working'))

  // ---- public ----

  app.get('/api/content', db, async (req, res) => {
    const [settings, items] = await Promise.all([store.getSettings(), store.listItems()])
    const collections = Object.fromEntries(Object.keys(schema.collections).map((key) => [key, []]))
    for (const item of items) collections[item.type]?.push({ id: item.id, ...item.data })
    res.set('Cache-Control', 'no-cache')
    res.json({ settings, collections })
  })

  app.get('/api/media/:id', db, async (req, res) => {
    const file = await store.getMedia(req.params.id)
    if (!file) return res.sendStatus(404)
    res.set({
      'Content-Type': file.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Disposition': `inline; filename="${encodeURIComponent(file.filename || 'file')}"`,
      'Cross-Origin-Resource-Policy': 'cross-origin',
    })
    res.send(file.data)
  })

  app.post('/send-email', async (req, res) => {
    const body = req.body || {}
    const fields = ['name', 'email', 'subject', 'message']
    const message = Object.fromEntries(fields.map((k) => [k, String(body[k] ?? '').trim()]))
    if (fields.some((k) => !message[k]) || !EMAIL.test(message.email) || message.message.length > 5000) {
      return res.status(400).json({ message: 'Please fill in every field with a valid email.' })
    }

    // The message is kept in the admin inbox even if email fails, and the reverse.
    let saved = false
    try {
      await store.connect()
      if ((await store.hit(`contact:${req.ip}`, 60 * 60 * 1000)) > 5) {
        return res.status(429).json({ message: 'Too many messages. Please try again later.' })
      }
      await store.addMessage(message)
      saved = true
    } catch (err) {
      console.error('Could not save message:', err.message)
    }

    try {
      await sendMail(message)
    } catch (err) {
      console.error('Email sending error:', err.message)
      if (!saved) return res.status(500).json({ message: 'Error in sending Email' })
    }
    res.json({ message: 'email sent Successfully' })
  })

  // ---- admin ----

  app.post('/api/admin/login', db, limit('login', 10, 15 * 60 * 1000), (req, res) => {
    if (!auth.configured()) {
      return res.status(503).json({ message: 'Set ADMIN_EMAIL, ADMIN_PASSWORD and a JWT_SECRET of 32+ characters on the server.' })
    }
    const token = auth.login(req.body?.email ?? '', req.body?.password ?? '')
    if (!token) return res.status(401).json({ message: 'Wrong email or password' })
    res.json({ token })
  })

  const admin = express.Router()
  admin.use(auth.requireAdmin, db)

  admin.get('/schema', (req, res) => res.json(schema))

  admin.get('/settings', async (req, res) => res.json(await store.getSettings()))
  admin.put('/settings', async (req, res) => {
    const fields = schema.settings.flatMap((g) => g.fields)
    res.json(await store.saveSettings(cleanFields(fields, req.body)))
  })

  const collection = (req, res, next) => {
    if (!Object.hasOwn(schema.collections, req.params.type)) return res.sendStatus(404)
    req.collection = schema.collections[req.params.type]
    next()
  }
  const itemFrom = (req) => ({
    data: cleanFields(req.collection.fields, req.body?.data),
    published: req.body?.published !== false,
  })

  admin.get('/items/:type', collection, async (req, res) => {
    res.json(await store.listItems(req.params.type))
  })
  admin.post('/items/:type', collection, async (req, res) => {
    res.status(201).json(await store.createItem(req.params.type, itemFrom(req), req.collection.newOnTop))
  })
  admin.put('/items/:type/order', collection, async (req, res) => {
    if (!Array.isArray(req.body?.ids)) return res.status(400).json({ message: 'ids must be a list' })
    await store.reorderItems(req.params.type, req.body.ids)
    res.sendStatus(204)
  })
  admin.put('/items/:type/:id', collection, async (req, res) => {
    const item = await store.updateItem(req.params.type, req.params.id, itemFrom(req))
    if (!item) return res.sendStatus(404)
    res.json(item)
  })
  admin.delete('/items/:type/:id', collection, async (req, res) => {
    res.sendStatus((await store.deleteItem(req.params.type, req.params.id)) ? 204 : 404)
  })

  admin.get('/messages', async (req, res) => res.json(await store.listMessages()))
  admin.patch('/messages/:id', async (req, res) => {
    await store.markMessage(req.params.id, Boolean(req.body?.read))
    res.sendStatus(204)
  })
  admin.delete('/messages/:id', async (req, res) => {
    await store.deleteMessage(req.params.id)
    res.sendStatus(204)
  })

  // Vercel rejects request bodies over 4.5 MB.
  admin.post('/media', express.raw({ type: media.TYPES, limit: '4mb' }), async (req, res) => {
    const contentType = String(req.headers['content-type'])
    if (!Buffer.isBuffer(req.body) || !media.isAllowed(contentType, req.body)) {
      return res.status(400).json({ message: 'Upload a JPG, PNG, WEBP, GIF or PDF file.' })
    }
    const filename = String(req.query.filename || 'file').slice(0, 120)
    res.status(201).json({ url: await media.saveUpload(store, { buffer: req.body, contentType, filename }) })
  })

  app.use('/api/admin', admin)

  app.use((err, req, res, next) => {
    if (err instanceof ValidationError) return res.status(400).json({ message: err.message })
    if (err.type === 'entity.too.large') return res.status(413).json({ message: 'File is too large (max 4 MB).' })
    console.error(err)
    res.status(err.status || 500).json({ message: 'Something went wrong on the server.' })
  })

  return app
}

module.exports = { createApp }
