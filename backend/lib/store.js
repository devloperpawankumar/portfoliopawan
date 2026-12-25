// All database access lives here.
const mongoose = require('mongoose')
const seed = require('../seed.json')
const { migrate } = require('./migrate')

const { Schema } = mongoose
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema)

const Settings = model('Settings', new Schema(
  { _id: String, data: Schema.Types.Mixed },
  { minimize: false },
))

const itemSchema = new Schema(
  {
    type: { type: String, required: true },
    slug: String,
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    data: Schema.Types.Mixed,
  },
  { timestamps: true, minimize: false },
)
itemSchema.index({ type: 1, order: 1 })
itemSchema.index({ type: 1, slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: 'string' } } })
const Item = model('Item', itemSchema)

const messageSchema = new Schema(
  { name: String, email: String, subject: String, message: String, read: { type: Boolean, default: false } },
  { timestamps: true },
)
messageSchema.index({ createdAt: -1 })
messageSchema.index({ read: 1, createdAt: -1 })
const Message = model('Message', messageSchema)

// url is empty for files kept in the database; they are served from /api/media/<id>.
const mediaSchema = new Schema(
  {
    filename: String, contentType: String, size: Number, alt: String,
    url: String, publicId: String, data: Buffer,
  },
  { timestamps: true },
)
mediaSchema.index({ createdAt: -1 })
const Media = model('Media', mediaSchema)

const User = model('User', new Schema(
  { email: { type: String, unique: true, required: true }, passwordHash: { type: String, required: true } },
  { timestamps: true },
))

// _id is a hash of the cookie value, so a database leak does not expose live sessions.
const Session = model('Session', new Schema({
  _id: String,
  userId: String,
  csrf: String,
  expiresAt: { type: Date, expires: 0 },
}))

const activitySchema = new Schema({ action: String, type: String, title: String }, { timestamps: true })
activitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 })
const Activity = model('Activity', activitySchema)

// Counts requests per key; MongoDB deletes each counter when it expires.
const Hit = model('Hit', new Schema({
  _id: String,
  count: Number,
  expiresAt: { type: Date, expires: 0 },
}))

const visitSchema = new Schema(
  { day: String, kind: String, path: String, visitor: String, source: String, device: String },
  { versionKey: false },
)
visitSchema.index({ day: 1, kind: 1 })
const Visit = model('Visit', visitSchema)

const byOrder = { order: 1, createdAt: 1 }
const isId = (id) => mongoose.isValidObjectId(id)
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const toItem = (d) => d && ({
  id: String(d._id), type: d.type, order: d.order, published: d.published,
  data: d.data, updatedAt: d.updatedAt,
})
const toMedia = (d) => d && ({
  id: String(d._id), filename: d.filename, contentType: d.contentType, size: d.size,
  alt: d.alt ?? '', url: d.url || `/api/media/${d._id}`, createdAt: d.createdAt,
})
const toMessage = ({ _id, __v, updatedAt, ...m }) => ({ id: String(_id), ...m })

const store = {
  async getSettings() {
    return (await Settings.findById('site').lean())?.data ?? {}
  },
  async saveSettings(data) {
    await Settings.updateOne({ _id: 'site' }, { data }, { upsert: true })
    return data
  },

  async listItems(type) {
    const docs = await Item.find(type ? { type } : { published: true }).sort(byOrder).lean()
    return docs.map(toItem)
  },
  async getItem(type, id) {
    return isId(id) ? toItem(await Item.findOne({ _id: id, type }).lean()) : null
  },
  async findBySlug(type, slug) {
    return toItem(await Item.findOne({ type, slug: String(slug) }).lean())
  },
  async createItem(type, { data, published }, onTop) {
    const edge = await Item.findOne({ type }).sort({ order: onTop ? 1 : -1 }).lean()
    const order = edge ? edge.order + (onTop ? -1 : 1) : 0
    const doc = await Item.create({ type, order, data, published, slug: data.slug || undefined })
    return toItem(doc.toObject())
  },
  async updateItem(type, id, { data, published }) {
    if (!isId(id)) return null
    const change = { data, published, ...(data.slug ? { slug: data.slug } : {}) }
    return toItem(await Item.findOneAndUpdate({ _id: id, type }, change, { returnDocument: 'after' }).lean())
  },
  async deleteItem(type, id) {
    if (!isId(id)) return false
    return (await Item.deleteOne({ _id: id, type })).deletedCount > 0
  },
  async reorderItems(type, ids) {
    const ops = ids.filter(isId).map((id, order) => ({
      updateOne: { filter: { _id: id, type }, update: { order } },
    }))
    if (ops.length) await Item.bulkWrite(ops)
  },

  async addVisit(visit) {
    await Visit.create(visit)
  },
  // Page views and visitors per day and kind.
  async visitsByDay(from, to) {
    const rows = await Visit.aggregate([
      { $match: { day: { $gte: from, $lte: to } } },
      { $group: { _id: { day: '$day', kind: '$kind', visitor: '$visitor' }, n: { $sum: 1 } } },
      { $group: { _id: { day: '$_id.day', kind: '$_id.kind' }, count: { $sum: '$n' }, visitors: { $sum: 1 } } },
    ])
    return rows.map(({ _id, count, visitors }) => ({ ..._id, count, visitors }))
  },
  async visitsBy(field, from, to) {
    const rows = await Visit.aggregate([
      { $match: { day: { $gte: from, $lte: to }, kind: 'view', [field]: { $nin: [null, ''] } } },
      { $group: { _id: `$${field}`, count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 10 },
    ])
    return rows.map((r) => ({ name: r._id, count: r.count }))
  },
  async firstVisitDay() {
    return (await Visit.findOne({}, { day: 1 }).sort({ day: 1 }).lean())?.day ?? ''
  },

  async addMessage(message) {
    await Message.create(message)
  },
  async listMessages({ q = '', unread = false, page = 1, limit = 20 } = {}) {
    const filter = {}
    if (unread) filter.read = false
    if (q) {
      const match = new RegExp(escape(q), 'i')
      filter.$or = ['name', 'email', 'subject', 'message'].map((k) => ({ [k]: match }))
    }
    const [docs, total, unreadCount] = await Promise.all([
      Message.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Message.countDocuments(filter),
      Message.countDocuments({ read: false }),
    ])
    return { items: docs.map(toMessage), total, unread: unreadCount }
  },
  async markMessage(id, read) {
    if (isId(id)) await Message.updateOne({ _id: id }, { read })
  },
  async deleteMessage(id) {
    if (isId(id)) await Message.deleteOne({ _id: id })
  },
  countMessages: () => Message.countDocuments(),

  async createMedia(file) {
    return toMedia((await Media.create(file)).toObject())
  },
  async listMedia({ q = '', page = 1, limit = 24 } = {}) {
    const filter = q ? { $or: [{ filename: new RegExp(escape(q), 'i') }, { alt: new RegExp(escape(q), 'i') }] } : {}
    const [docs, total] = await Promise.all([
      Media.find(filter, { data: 0 }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Media.countDocuments(filter),
    ])
    return { items: docs.map(toMedia), total }
  },
  async getMedia(id) {
    return isId(id) ? toMedia(await Media.findById(id, { data: 0 }).lean()) : null
  },
  async getMediaPublicId(id) {
    return isId(id) ? (await Media.findById(id, { publicId: 1 }).lean())?.publicId : ''
  },
  async getMediaFile(id) {
    if (!isId(id)) return null
    const doc = await Media.findById(id)
    return doc?.data ? { contentType: doc.contentType, filename: doc.filename, data: doc.data } : null
  },
  async updateMedia(id, change) {
    return isId(id) ? toMedia(await Media.findByIdAndUpdate(id, change, { returnDocument: 'after' }).select('-data').lean()) : null
  },
  async deleteMedia(id) {
    if (isId(id)) await Media.deleteOne({ _id: id })
  },
  async mediaAlts() {
    const docs = await Media.find({ alt: { $nin: [null, ''] } }, { alt: 1, url: 1 }).lean()
    return Object.fromEntries(docs.map((d) => [d.url || `/api/media/${d._id}`, d.alt]))
  },

  async countUsers() {
    return User.countDocuments()
  },
  async findUser(email) {
    const u = await User.findOne({ email: String(email).toLowerCase() }).lean()
    return u && { id: String(u._id), email: u.email, passwordHash: u.passwordHash }
  },
  async findUserById(id) {
    const u = isId(id) && await User.findById(id).lean()
    return u ? { id: String(u._id), email: u.email, passwordHash: u.passwordHash } : null
  },
  async saveUser({ email, passwordHash }) {
    await User.updateOne({ email: email.toLowerCase() }, { passwordHash }, { upsert: true })
  },

  async createSession(session) {
    await Session.create({ _id: session.id, userId: session.userId, csrf: session.csrf, expiresAt: session.expiresAt })
  },
  async getSession(id) {
    const s = await Session.findById(id).lean()
    return s && s.expiresAt > new Date() ? s : null
  },
  async deleteSession(id) {
    await Session.deleteOne({ _id: id })
  },
  async deleteOtherSessions(userId, keepId) {
    await Session.deleteMany({ userId, _id: { $ne: keepId } })
  },

  async addActivity(entry) {
    await Activity.create(entry)
  },
  async listActivity(limit = 12) {
    const docs = await Activity.find().sort({ createdAt: -1 }).limit(limit).lean()
    return docs.map((a) => ({ id: String(a._id), action: a.action, type: a.type, title: a.title, createdAt: a.createdAt }))
  },

  // Returns how many times `key` was hit in the current time window.
  async hit(key, windowMs) {
    const bucket = Math.floor(Date.now() / windowMs)
    const doc = await Hit.findOneAndUpdate(
      { _id: `${key}:${bucket}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * windowMs) } },
      { upsert: true, returnDocument: 'after' },
    ).lean()
    return doc.count
  },
}

// Imports the starting content once, on the first run against an empty database.
async function seedIfEmpty() {
  if (await Settings.exists({ _id: 'site' })) return
  try {
    await Settings.create({ _id: 'site', data: seed.settings })
  } catch (err) {
    if (err.code === 11000) return // another instance is seeding
    throw err
  }
  const docs = Object.entries(seed.collections).flatMap(([type, items]) =>
    items.map((data, order) => ({ type, order, data })))
  await Item.insertMany(docs)
  await migrate(store)
}

let connecting

// Serverless functions are reused between requests, so the connection is cached.
store.connect = () => {
  if (!connecting) {
    connecting = (async () => {
      if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set')
      await mongoose.connect(process.env.MONGODB_URI, {
        dbName: process.env.MONGODB_DB || undefined,
        serverSelectionTimeoutMS: 8000,
      })
      await seedIfEmpty()
    })().catch((err) => {
      connecting = null
      throw err
    })
  }
  return connecting
}

module.exports = store
