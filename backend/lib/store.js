// All database access lives here.
const mongoose = require('mongoose')
const seed = require('../seed.json')

const { Schema } = mongoose
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema)

const Settings = model('Settings', new Schema(
  { _id: String, data: Schema.Types.Mixed },
  { minimize: false },
))

const Item = model('Item', new Schema(
  {
    type: { type: String, required: true, index: true },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    data: Schema.Types.Mixed,
  },
  { timestamps: true, minimize: false },
))

const Message = model('Message', new Schema(
  { name: String, email: String, subject: String, message: String, read: { type: Boolean, default: false } },
  { timestamps: true },
))

const Media = model('Media', new Schema(
  { filename: String, contentType: String, data: Buffer },
  { timestamps: true },
))

// Counts requests per key; MongoDB deletes each counter when it expires.
const Hit = model('Hit', new Schema({
  _id: String,
  count: Number,
  expiresAt: { type: Date, expires: 0 },
}))

let connecting

// Serverless functions are reused between requests, so the connection is cached.
function connect() {
  if (!connecting) {
    connecting = (async () => {
      if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set')
      await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      await seedIfEmpty()
    })().catch((err) => {
      connecting = null
      throw err
    })
  }
  return connecting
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
}

const toItem = (d) => ({ id: String(d._id), order: d.order, published: d.published, data: d.data })
const byOrder = { order: 1, createdAt: 1 }
const isId = (id) => mongoose.isValidObjectId(id)

module.exports = {
  connect,

  async getSettings() {
    return (await Settings.findById('site').lean())?.data ?? {}
  },
  async saveSettings(data) {
    await Settings.updateOne({ _id: 'site' }, { data }, { upsert: true })
    return data
  },

  async listItems(type) {
    const filter = type ? { type } : { published: true }
    const docs = await Item.find(filter).sort(byOrder).lean()
    return docs.map((d) => ({ ...toItem(d), type: d.type }))
  },
  async createItem(type, { data, published }, onTop) {
    const edge = await Item.findOne({ type }).sort({ order: onTop ? 1 : -1 }).lean()
    const order = edge ? edge.order + (onTop ? -1 : 1) : 0
    return toItem(await Item.create({ type, order, data, published }))
  },
  async updateItem(type, id, { data, published }) {
    if (!isId(id)) return null
    const doc = await Item.findOneAndUpdate({ _id: id, type }, { data, published }, { new: true }).lean()
    return doc && toItem(doc)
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

  async addMessage(message) {
    await Message.create(message)
  },
  async listMessages() {
    const docs = await Message.find().sort({ createdAt: -1 }).limit(200).lean()
    return docs.map(({ _id, __v, updatedAt, ...m }) => ({ id: String(_id), ...m }))
  },
  async markMessage(id, read) {
    if (isId(id)) await Message.updateOne({ _id: id }, { read })
  },
  async deleteMessage(id) {
    if (isId(id)) await Message.deleteOne({ _id: id })
  },

  async saveMedia(file) {
    return String((await Media.create(file))._id)
  },
  async getMedia(id) {
    if (!isId(id)) return null
    const doc = await Media.findById(id)
    return doc && { contentType: doc.contentType, filename: doc.filename, data: doc.data }
  },

  // Returns how many times `key` was hit in the current time window.
  async hit(key, windowMs) {
    const bucket = Math.floor(Date.now() / windowMs)
    const doc = await Hit.findOneAndUpdate(
      { _id: `${key}:${bucket}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * windowMs) } },
      { upsert: true, new: true },
    ).lean()
    return doc.count
  },
}
