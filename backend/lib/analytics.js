// Visit counting. No cookies are used and no IP address is stored.
const crypto = require('crypto')

const zone = () => process.env.ANALYTICS_TIMEZONE || 'Asia/Karachi'
// The calendar day, as YYYY-MM-DD, where the owner lives.
const dayOf = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: zone(), year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python/i
const SOURCES = [
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin/, 'LinkedIn'],
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)bing\.com$/, 'Bing'],
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)(facebook\.com|fb\.com)$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, 'WhatsApp'],
  [/^(t\.co|x\.com|twitter\.com)$/, 'X / Twitter'],
]

const sourceName = (value) => {
  const host = String(value).toLowerCase().replace(/^www\./, '').slice(0, 80)
  if (!host) return 'Direct'
  if (!/^[a-z0-9 ._-]+$/.test(host)) return 'Other'
  return SOURCES.find(([match, name]) => match.test(host) || host === name.toLowerCase())?.[1] ?? host
}

// Only real pages are listed, so the report cannot be filled with invented addresses.
const pageName = (value) => {
  const path = String(value || '/').split(/[?#]/)[0].replace(/(.)\/+$/, '$1').toLowerCase()
  return /^\/($|(projects|blog)(\/[a-z0-9-]{1,100})?$)/.test(path) ? path : '(not found)'
}

// The same person gets a different code every day, so visits cannot be followed over time.
const visitorCode = (day, ip, agent) =>
  crypto.createHmac('sha256', process.env.MONGODB_URI || 'local').update(`${day}|${ip}|${agent}`).digest('hex').slice(0, 16)

// Returns the record to store, or null when the request should not be counted.
function visitFrom(req) {
  const agent = String(req.get('user-agent') || '')
  const body = req.body || {}
  if (!agent || BOT.test(agent) || !['view', 'cv'].includes(body.kind)) return null
  const day = dayOf()
  return {
    day,
    kind: body.kind,
    path: pageName(body.path),
    visitor: visitorCode(day, req.ip, agent),
    // Sent only for the page someone arrived on.
    source: typeof body.source === 'string' ? sourceName(body.source) : '',
    device: /ipad|tablet/i.test(agent) ? 'Tablet' : /mobi|android|iphone/i.test(agent) ? 'Phone' : 'Computer',
  }
}

// ---- reports ----

const PERIODS = { day: 30, week: 12, month: 12, year: 5 }
const toDate = (day) => new Date(`${day}T00:00:00Z`)
const toDay = (date) => date.toISOString().slice(0, 10)
const addDays = (day, n) => toDay(new Date(toDate(day).getTime() + n * 86400000))

// First day of the period containing `day`. Weeks start on Monday.
function startOf(period, day) {
  if (period === 'week') return addDays(day, -((toDate(day).getUTCDay() + 6) % 7))
  if (period === 'month') return `${day.slice(0, 7)}-01`
  if (period === 'year') return `${day.slice(0, 4)}-01-01`
  return day
}

function shift(period, start, n) {
  if (period === 'day') return addDays(start, n)
  if (period === 'week') return addDays(start, n * 7)
  const date = toDate(start)
  if (period === 'month') date.setUTCMonth(date.getUTCMonth() + n)
  else date.setUTCFullYear(date.getUTCFullYear() + n)
  return toDay(date)
}

const empty = () => ({ views: 0, visitors: 0, cv: 0, messages: 0 })
const COLUMN = { view: 'views', cv: 'cv', message: 'messages' }

function sum(days, from, to) {
  const total = empty()
  for (const row of days) {
    if (row.day < from || row.day > to) continue
    total[COLUMN[row.kind]] += row.count
    if (row.kind === 'view') total.visitors += row.visitors
  }
  return total
}

async function report(store, { period, at } = {}) {
  if (!Object.hasOwn(PERIODS, period)) period = 'day'
  const today = dayOf()
  const latest = startOf(period, today)
  const starts = Array.from({ length: PERIODS[period] }, (_, i) => shift(period, latest, i - PERIODS[period] + 1))
  const wanted = /^\d{4}-\d{2}-\d{2}$/.test(at) && !Number.isNaN(toDate(at).getTime()) ? startOf(period, at) : latest
  const start = starts.includes(wanted) ? wanted : latest
  const lastDay = addDays(shift(period, start, 1), -1)
  const end = lastDay > today ? today : lastDay

  // An unfinished period is compared with the same number of days of the one before.
  const before = shift(period, start, -1)
  let beforeEnd = addDays(start, -1)
  if (end < lastDay) {
    const sameLength = addDays(before, (toDate(end) - toDate(start)) / 86400000)
    if (sameLength < beforeEnd) beforeEnd = sameLength
  }

  const [days, pages, sources, devices, since] = await Promise.all([
    store.visitsByDay(before < starts[0] ? before : starts[0], today),
    store.visitsBy('path', start, end),
    store.visitsBy('source', start, end),
    store.visitsBy('device', start, end),
    store.firstVisitDay(),
  ])
  return {
    period,
    since,
    selected: { start, end, unfinished: end < lastDay || end === today },
    totals: sum(days, start, end),
    previous: sum(days, before, beforeEnd),
    series: starts.map((s) => ({ start: s, ...sum(days, s, addDays(shift(period, s, 1), -1)) })),
    pages,
    sources,
    devices,
  }
}

module.exports = { visitFrom, report, dayOf }
