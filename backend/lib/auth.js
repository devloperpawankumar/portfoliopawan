// Cookie sessions stored in the database, with a CSRF token for every change.
const crypto = require('crypto')
const bcrypt = require('bcryptjs')

const COOKIE = 'sid'
const LIFETIME = 12 * 60 * 60 * 1000
const MIN_PASSWORD = 12

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex')
const random = () => crypto.randomBytes(32).toString('base64url')
const hashPassword = (password) => bcrypt.hash(password, 12)

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync(random(), 12)

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
  path: '/api',
})

function createAuth(store) {
  // The first admin account comes from the environment. Afterwards the database is used.
  async function bootstrap() {
    const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env
    if (!email || !password || (await store.countUsers())) return
    await store.saveUser({ email, passwordHash: await hashPassword(password) })
  }

  async function login(res, email, password) {
    await bootstrap()
    const user = await store.findUser(email)
    const ok = await bcrypt.compare(String(password), user?.passwordHash ?? DUMMY_HASH)
    if (!user || !ok) return null
    const token = random()
    const csrf = random()
    await store.createSession({ id: sha256(token), userId: user.id, csrf, expiresAt: new Date(Date.now() + LIFETIME) })
    res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: LIFETIME })
    return { email: user.email, csrf }
  }

  async function requireAdmin(req, res, next) {
    const token = req.cookies?.[COOKIE]
    const session = token ? await store.getSession(sha256(token)) : null
    const user = session && await store.findUserById(session.userId)
    if (!user) return res.status(401).json({ message: 'Please sign in again' })
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.get('X-CSRF-Token') !== session.csrf) {
        return res.status(403).json({ message: 'Your session check failed. Reload the page.' })
      }
    }
    req.admin = { user, session }
    next()
  }

  async function logout(req, res) {
    await store.deleteSession(req.admin.session._id)
    res.clearCookie(COOKIE, cookieOptions())
  }

  // Returns an error message, or null when the password was changed.
  async function changePassword(req, current, next) {
    const { user, session } = req.admin
    if (!(await bcrypt.compare(String(current), user.passwordHash))) return 'Current password is wrong'
    if (String(next).length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters`
    await store.saveUser({ email: user.email, passwordHash: await hashPassword(String(next)) })
    await store.deleteOtherSessions(user.id, session._id)
    return null
  }

  return { login, requireAdmin, logout, changePassword }
}

module.exports = { createAuth, hashPassword, COOKIE, MIN_PASSWORD }
