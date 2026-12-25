const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const { publicContent, publicPost, pageMeta, sitemap } = require('./content')
const { createAuth } = require('./auth')
const adminRoutes = require('./admin')
const { visitFrom, dayOf } = require('./analytics')
const { ValidationError } = require('./validate')

const DEFAULT_ORIGINS = 'https://pawankumar-dev.vercel.app,https://pawanportfolio-plum.vercel.app,http://localhost:5173'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LIMITS = { name: 100, email: 200, subject: 200, message: 5000 }

function createApp({ store, sendMail }) {
  const app = express()
  app.set('trust proxy', 1)
  app.disable('x-powered-by')
  const auth = createAuth(store)

  const origins = (process.env.ALLOWED_ORIGINS || DEFAULT_ORIGINS)
    .split(',').map((o) => o.trim().replace(/\/$/, ''))
  app.use(cors({ origin: origins, methods: ['GET', 'POST'] }))
  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' })
    next()
  })
  app.use(express.json({ limit: '1mb' }))
  app.use(cookieParser())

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

  const limit = (name, max, windowMs, keyOf = (req) => req.ip) => async (req, res, next) => {
    if ((await store.hit(`${name}:${keyOf(req)}`, windowMs)) > max) {
      return res.status(429).json({ message: 'Too many attempts. Please try again later.' })
    }
    next()
  }

  app.get('/', (req, res) => res.send('welcome it is working'))

  // ---- public ----

  app.get('/api/content', db, async (req, res) => {
    res.set('Cache-Control', 'no-cache')
    res.json(await publicContent(store))
  })

  app.get('/api/posts/:slug', db, async (req, res) => {
    const post = await publicPost(store, req.params.slug)
    if (!post) return res.status(404).json({ message: 'Article not found' })
    res.set('Cache-Control', 'no-cache')
    res.json(post)
  })

  app.get('/api/seo', db, async (req, res) => {
    res.json(await pageMeta(store, String(req.query.path || '/').slice(0, 200)))
  })

  app.get('/api/sitemap.xml', db, async (req, res) => {
    res.type('application/xml').send(await sitemap(store))
  })

  app.get('/api/media/:id', db, async (req, res) => {
    const file = await store.getMediaFile(req.params.id)
    if (!file) return res.sendStatus(404)
    res.set({
      'Content-Type': file.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Disposition': `inline; filename="${encodeURIComponent(file.filename || 'file')}"`,
      'Cross-Origin-Resource-Policy': 'cross-origin',
    })
    res.send(file.data)
  })

  app.post('/api/track', db, limit('track', 120, 60 * 1000), async (req, res) => {
    const visit = visitFrom(req)
    if (visit) await store.addVisit(visit)
    res.sendStatus(204)
  })

  app.post('/send-email', async (req, res) => {
    const body = req.body || {}
    // A hidden field that people never see; only bots fill it in.
    if (body.website) return res.json({ message: 'email sent Successfully' })

    const message = Object.fromEntries(Object.keys(LIMITS).map((k) => [k, String(body[k] ?? '').trim()]))
    const bad = Object.keys(LIMITS).find((k) => !message[k] || message[k].length > LIMITS[k])
      || (!EMAIL.test(message.email) && 'email')
    if (bad) return res.status(400).json({ message: 'Please fill in every field with a valid email.', field: bad })
    message.subject = message.subject.replace(/[\r\n]+/g, ' ')

    // The message is kept in the admin inbox even if email fails, and the reverse.
    let saved = false
    let notify = ''
    try {
      await store.connect()
      if ((await store.hit(`contact:${req.ip}`, 60 * 60 * 1000)) > 5) {
        return res.status(429).json({ message: 'Too many messages. Please try again later.' })
      }
      notify = (await store.getSettings()).notifyEmail
      await store.addMessage(message)
      saved = true
      // Counted separately, so reports stay right after a message is deleted.
      await store.addVisit({ day: dayOf(), kind: 'message' })
    } catch (err) {
      console.error('Could not save message:', err.message)
    }

    try {
      await sendMail(message, notify)
    } catch (err) {
      console.error('Email sending error:', err.message)
      if (!saved) return res.status(500).json({ message: 'Error in sending Email' })
    }
    res.json({ message: 'email sent Successfully' })
  })

  // ---- admin ----

  const email = (req) => String(req.body?.email ?? '').toLowerCase().slice(0, 200)
  app.post(
    '/api/admin/login', db,
    limit('login', 10, 15 * 60 * 1000),
    limit('login-account', 30, 15 * 60 * 1000, email),
    async (req, res) => {
      const session = await auth.login(res, email(req), req.body?.password ?? '')
      if (!session) return res.status(401).json({ message: 'Wrong email or password' })
      res.json(session)
    },
  )

  app.use('/api/admin', db, auth.requireAdmin, adminRoutes({ store, auth }))

  app.use((err, req, res, next) => {
    if (err instanceof ValidationError) return res.status(400).json({ message: err.message, field: err.field })
    if (err.type === 'entity.too.large') return res.status(413).json({ message: 'File is too large (max 4 MB).' })
    if (err.code === 11000) return res.status(409).json({ message: 'That web address is already used.', field: 'slug' })
    if (res.headersSent) return next(err)
    console.error(err)
    res.status(err.status || 500).json({ message: 'Something went wrong on the server.' })
  })

  return app
}

module.exports = { createApp }
