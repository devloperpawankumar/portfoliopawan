// Runs the real API and database code against a throwaway database, dropped at the end.
import { createRequire } from 'node:module'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'

const require = createRequire(import.meta.url)
require('dotenv').config({ quiet: true })

const DB = `portfolio_test_${Date.now()}`
const ADMIN = { email: 'admin@example.test', password: 'test-password-only-123' }
Object.assign(process.env, {
  MONGODB_DB: DB, ADMIN_EMAIL: ADMIN.email, ADMIN_PASSWORD: ADMIN.password,
  ALLOWED_ORIGINS: 'http://localhost:5173', CLOUDINARY_URL: '',
})

const mongoose = require('mongoose')
const store = require('../lib/store')
const { createApp } = require('../lib/app')
const { migrate } = require('../lib/migrate')

const mails = []
const app = createApp({ store, sendMail: async (m) => mails.push(m) })
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

let cookie
let csrf
const as = (method, url) => {
  const req = request(app)[method](url).set('Cookie', cookie)
  return method === 'get' ? req : req.set('X-CSRF-Token', csrf)
}
const create = (type, data, published = true) => as('post', `/api/admin/items/${type}`).send({ data, published })

beforeAll(async () => {
  await store.connect()
  expect(mongoose.connection.db.databaseName).toBe(DB)
  await mongoose.connection.syncIndexes()
  const res = await request(app).post('/api/admin/login').send(ADMIN)
  expect(res.status).toBe(200)
  cookie = res.headers['set-cookie'][0].split(';')[0]
  csrf = res.body.csrf
}, 90_000)

afterAll(async () => {
  if (mongoose.connection.db?.databaseName.startsWith('portfolio_test_')) await mongoose.connection.db.dropDatabase()
  await mongoose.disconnect()
})

describe('sign-in', () => {
  it('sets a locked-down cookie', async () => {
    const res = await request(app).post('/api/admin/login').send(ADMIN)
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/)
    expect(res.headers['set-cookie'][0]).toMatch(/SameSite=Strict/)
    expect(res.body.token).toBeUndefined()
  })
  it('rejects wrong details and missing or forged cookies', async () => {
    expect((await request(app).post('/api/admin/login').send({ ...ADMIN, password: 'wrong' })).status).toBe(401)
    expect((await request(app).post('/api/admin/login').send({ email: { $ne: null }, password: { $ne: null } })).status).toBe(401)
    expect((await request(app).get('/api/admin/settings')).status).toBe(401)
    expect((await request(app).get('/api/admin/settings').set('Cookie', 'sid=forged')).status).toBe(401)
  })
  it('requires the CSRF token for changes', async () => {
    const res = await request(app).post('/api/admin/items/tags').set('Cookie', cookie).send({ data: { title: 'x' } })
    expect(res.status).toBe(403)
  })
})

describe('content', () => {
  it('starts with the existing content, upgraded', async () => {
    const { body } = await request(app).get('/api/content')
    expect(body.collections.projects).toHaveLength(10)
    expect(body.collections.projects.every((p) => p.slug && p.categoryId)).toBe(true)
    expect(body.collections.education.length).toBeGreaterThan(0)
    expect(body.collections.experience.map((e) => e.company)).toContain('SESSI')
    expect(body.collections.experience.map((e) => e.company)).not.toContain('Freelancing')
    expect(body.settings.notifyEmail).toBeUndefined()
  })
  it('sends every declared field, also for migrated entries', async () => {
    const { collections } = (await request(app).get('/api/content')).body
    for (const job of collections.experience) {
      expect(Array.isArray(job.highlights) && Array.isArray(job.tech)).toBe(true)
    }
  })
  it('does not change anything when migrated again', async () => {
    const changes = []
    await migrate(store, { log: (line) => changes.push(line) })
    expect(changes).toEqual([])
  })
  it('creates, edits, hides, reorders and deletes', async () => {
    const a = (await create('achievements', { title: 'First', hacked: 'x' })).body
    const b = (await create('achievements', { title: 'Second' })).body
    expect(a.data.hacked).toBeUndefined()
    expect((await as('put', `/api/admin/items/achievements/${a.id}`).send({ data: { title: 'Edited' }, published: false })).body.data.title).toBe('Edited')
    const visible = (await request(app).get('/api/content')).body.collections.achievements
    expect(visible.map((i) => i.title)).not.toContain('Edited')
    expect((await as('put', '/api/admin/items/achievements/order').send({ ids: [b.id, a.id] })).status).toBe(204)
    const all = (await as('get', '/api/admin/items/achievements')).body.map((i) => i.id)
    expect(all.indexOf(b.id)).toBeLessThan(all.indexOf(a.id))
    expect((await as('delete', `/api/admin/items/achievements/${a.id}`)).status).toBe(204)
    expect((await as('delete', `/api/admin/items/achievements/${a.id}`)).status).toBe(404)
  })
  it('validates input', async () => {
    expect((await create('testimonials', { name: 'No quote' })).status).toBe(400)
    expect((await create('updates', { title: 'x', link: 'javascript:alert(1)' })).status).toBe(400)
    expect((await create('posts', { title: 'x', categoryId: 'a'.repeat(24) })).status).toBe(400)
    expect((await as('get', '/api/admin/items/__proto__')).status).toBe(404)
  })
  it('stores education marks and rejects impossible ones', async () => {
    const entry = { degree: 'Test degree', institution: 'Test' }
    const saved = await create('education', { ...entry, marksObtained: '3.7', marksTotal: '4' }, false)
    expect(saved.body.data).toMatchObject({ marksObtained: 3.7, marksTotal: 4 })
    expect((await create('education', entry, false)).status).toBe(201)
    for (const bad of [{ marksObtained: 5, marksTotal: 4 }, { marksObtained: 3 }, { marksTotal: 4 }, { marksObtained: 0, marksTotal: 0 }]) {
      expect((await create('education', { ...entry, ...bad }, false)).body.field).toBe('marksTotal')
    }
  })
  it('restamps a popup only when its content changes', async () => {
    const data = { title: 'Work in progress', popup: true }
    const made = (await create('current', data, false)).body
    expect(made.data.popupAt).toBeTruthy()
    const put = async (next) => (await as('put', `/api/admin/items/current/${made.id}`).send({ data: next, published: false })).body.data
    expect((await put(made.data)).popupAt).toBe(made.data.popupAt)
    await new Promise((r) => setTimeout(r, 5))
    expect((await put({ ...made.data, status: 'Nearly done' })).popupAt > made.data.popupAt).toBe(true)
    for (const type of ['projects', 'posts', 'achievements', 'certifications']) {
      const { body } = await as('get', '/api/admin/schema')
      expect(body.collections[type].fields.filter((f) => f.name === 'popup')).toHaveLength(1)
    }
  })
  it('marks an update as a popup only when asked', async () => {
    const plain = (await create('updates', { title: 'Plain' }, false)).body
    const popup = (await create('updates', { title: 'Popup', popup: true }, false)).body
    expect([plain.data.popup, popup.data.popup]).toEqual([false, true])
  })
  it('handles the blog: web address, clean HTML, drafts and reading time', async () => {
    const body = '<p onclick="x()">Hello</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>'
    const first = (await create('posts', { title: 'My First Post!', body })).body
    expect(first.data.slug).toBe('my-first-post')
    expect(first.data.body).not.toMatch(/script|onclick|javascript/)
    expect((await create('posts', { title: 'My First Post' })).body.data.slug).toBe('my-first-post-2')
    expect((await create('posts', { title: 'Other', slug: 'my-first-post' })).status).toBe(400)
    await create('posts', { title: 'Draft post' }, false)
    await create('posts', { title: 'Later', publishedAt: '2999-01-01' })
    const list = (await request(app).get('/api/content')).body.collections.posts
    expect(list.map((p) => p.slug).sort()).toEqual(['my-first-post', 'my-first-post-2'])
    expect(list[0].body).toBeUndefined()
    expect(list[0].readingMinutes).toBe(1)
    expect((await request(app).get('/api/posts/my-first-post')).status).toBe(200)
    expect((await request(app).get('/api/posts/draft-post')).status).toBe(404)
    expect((await request(app).get('/api/posts/later')).status).toBe(404)
  })
  it('describes pages for search engines', async () => {
    expect((await request(app).get('/api/seo?path=/blog/my-first-post')).body.type).toBe('article')
    expect((await request(app).get('/api/seo?path=/blog/nope')).body.status).toBe(404)
    const xml = (await request(app).get('/api/sitemap.xml')).text
    expect(xml).toContain('/blog/my-first-post')
    expect(xml).not.toContain('draft-post')
  })
  it('saves settings and records activity', async () => {
    const settings = (await as('get', '/api/admin/settings')).body
    const res = await as('put', '/api/admin/settings').send({ ...settings, availability: 'Open to work' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ availability: 'Open to work', heroName: settings.heroName, accentFrom: settings.accentFrom })
    const overview = (await as('get', '/api/admin/overview')).body
    expect(overview.counts.projects.total).toBe(10)
    expect(overview.activity[0].title).toBe('Site settings')
    expect(overview.issues.length).toBeGreaterThan(0)
  })
})

describe('media', () => {
  it('uploads, serves, replaces and protects files that are in use', async () => {
    const up = await as('post', '/api/admin/media?filename=a.png').set('Content-Type', 'image/png').send(PNG)
    expect(up.status).toBe(201)
    expect((await request(app).get(up.body.url)).status).toBe(200)
    await as('patch', `/api/admin/media/${up.body.id}`).send({ alt: 'A dot' })
    await create('updates', { title: 'Uses file', image: up.body.url })
    const blocked = await as('delete', `/api/admin/media/${up.body.id}`)
    expect(blocked.status).toBe(409)
    expect(blocked.body.uses[0]).toContain('Uses file')
    const swapped = await as('put', `/api/admin/media/${up.body.id}/file?filename=b.png`).set('Content-Type', 'image/png').send(PNG)
    expect(swapped.body.url).not.toBe(up.body.url)
    const content = (await request(app).get('/api/content')).body
    expect(content.collections.updates[0].image).toBe(swapped.body.url)
    expect(content.mediaAlt[swapped.body.url]).toBe('A dot')
    expect((await as('delete', `/api/admin/media/${up.body.id}?force=true`)).status).toBe(204)
  })
  it('rejects disguised and unsafe files', async () => {
    const send = (type, body) => as('post', '/api/admin/media').set('Content-Type', type).send(body)
    expect((await send('image/png', Buffer.from('<script>'))).status).toBe(400)
    expect((await send('image/svg+xml', Buffer.from('<svg/>'))).status).toBe(400)
  })
})

describe('contact form and inbox', () => {
  const message = { name: 'Visitor', email: 'visitor@example.test', subject: 'Hello\r\nBcc: x@y.z', message: 'Testing' }
  it('stores, emails, searches and deletes messages', async () => {
    expect((await request(app).post('/send-email').send(message)).status).toBe(200)
    expect(mails.at(-1).subject).not.toContain('\n')
    const found = (await as('get', '/api/admin/messages?q=visitor&unread=true')).body
    expect(found.total).toBe(1)
    await as('patch', `/api/admin/messages/${found.items[0].id}`).send({ read: true })
    expect((await as('get', '/api/admin/messages?unread=true')).body.total).toBe(0)
    expect((await as('delete', `/api/admin/messages/${found.items[0].id}`)).status).toBe(204)
  })
  it('ignores bots and rejects bad input', async () => {
    const sent = mails.length
    expect((await request(app).post('/send-email').send({ ...message, website: 'spam' })).status).toBe(200)
    expect(mails.length).toBe(sent)
    expect((await request(app).post('/send-email').send({ ...message, email: 'no' })).status).toBe(400)
    expect((await request(app).post('/send-email').send({ ...message, name: 'x'.repeat(101) })).status).toBe(400)
  })
  it('limits repeated messages', async () => {
    let status
    for (let i = 0; i < 7; i += 1) status = (await request(app).post('/send-email').send(message)).status
    expect(status).toBe(429)
  })
})

describe('analytics', () => {
  const browser = 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'
  const track = (body, agent = browser) => request(app).post('/api/track').set('User-Agent', agent).send(body)

  it('counts real visits, not bots, and reports them by period', async () => {
    expect((await track({ kind: 'view', path: '/', source: 'www.linkedin.com' })).status).toBe(204)
    await track({ kind: 'view', path: '/projects?x=1' })
    await track({ kind: 'view', path: '/wp-admin' })
    await track({ kind: 'cv', path: '/' })
    await track({ kind: 'view', path: '/' }, 'Googlebot/2.1')
    await track({ kind: 'nonsense', path: '/' })

    for (const period of ['day', 'week', 'month', 'year']) {
      const { body } = await as('get', `/api/admin/analytics?period=${period}`)
      expect(body.totals).toMatchObject({ views: 3, visitors: 1, cv: 1 })
      expect(body.series.at(-1)).toMatchObject({ start: body.selected.start, views: 3 })
      expect(body.previous.views).toBe(0)
      expect(body.sources).toEqual([{ name: 'LinkedIn', count: 1 }])
      expect(body.pages.map((p) => p.name).sort()).toEqual(['(not found)', '/', '/projects'])
      expect(body.devices).toEqual([{ name: 'Computer', count: 3 }])
    }
    const raw = await mongoose.connection.db.collection('visits').find().toArray()
    expect(JSON.stringify(raw)).not.toMatch(/127\.0\.0\.1|Mozilla/)
  })
  it('shows reports only to the admin and tolerates odd input', async () => {
    expect((await request(app).get('/api/admin/analytics')).status).toBe(401)
    expect((await as('get', '/api/admin/analytics?period=__proto__&at=zzz')).body.period).toBe('day')
  })
})

describe('account', () => {
  it('changes the password and signs out for real', async () => {
    const short = await as('post', '/api/admin/password').send({ current: ADMIN.password, next: 'short' })
    expect(short.status).toBe(400)
    const next = 'another-test-password-456'
    expect((await as('post', '/api/admin/password').send({ current: ADMIN.password, next })).status).toBe(204)
    expect((await request(app).post('/api/admin/login').send(ADMIN)).status).toBe(401)
    expect((await as('post', '/api/admin/logout')).status).toBe(204)
    expect((await as('get', '/api/admin/me')).status).toBe(401)
  })
  it('slows down password guessing', async () => {
    let status
    for (let i = 0; i < 12; i += 1) status = (await request(app).post('/api/admin/login').send({ ...ADMIN, password: 'no' })).status
    expect(status).toBe(429)
  })
})
