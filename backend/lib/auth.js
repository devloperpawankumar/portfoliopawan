const crypto = require('crypto')
const jwt = require('jsonwebtoken')

const digest = (value) => crypto.createHash('sha256').update(String(value)).digest()
const same = (a, b) => crypto.timingSafeEqual(digest(a), digest(b))

const configured = () =>
  Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && (process.env.JWT_SECRET || '').length >= 32)

// Includes the password, so changing it signs out every old session.
const secret = () => `${process.env.JWT_SECRET}:${digest(process.env.ADMIN_PASSWORD).toString('hex')}`

function login(email, password) {
  const emailOk = same(String(email).toLowerCase(), process.env.ADMIN_EMAIL.toLowerCase())
  const passwordOk = same(password, process.env.ADMIN_PASSWORD)
  if (!emailOk || !passwordOk) return null
  return jwt.sign({ role: 'admin' }, secret(), { expiresIn: '12h' })
}

function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '')
  try {
    if (!configured()) throw new Error('not configured')
    jwt.verify(token, secret(), { algorithms: ['HS256'] })
    next()
  } catch {
    res.status(401).json({ message: 'Please sign in again' })
  }
}

module.exports = { configured, login, requireAdmin }
