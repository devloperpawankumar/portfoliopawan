// Keeps only fields declared in the schema and coerces them to the right type.
const sanitizeHtml = require('sanitize-html')

class ValidationError extends Error {
  constructor(message, field) {
    super(message)
    this.field = field
  }
}

// Blocks javascript:, data: and similar, which would run code when clicked.
const SAFE_URL = /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))|^[\w-]+(\/|\.[a-z0-9]+$)/i
const ID = /^[a-f0-9]{24}$/i
const MAX = { textarea: 20000, richtext: 300000 }

const slugify = (value) =>
  String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

const cleanHtml = (html) => sanitizeHtml(html, {
  allowedTags: ['p', 'br', 'h2', 'h3', 'h4', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'hr', 'img'],
  allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt'], code: ['class'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
  transformTags: { a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }) },
})

const toList = (value, separator) =>
  (Array.isArray(value) ? value : String(value ?? '').split(separator))
    .map((v) => String(v).trim().slice(0, 500)).filter(Boolean).slice(0, 100)

function clean(field, value) {
  const fail = (message) => { throw new ValidationError(`${field.label}: ${message}`, field.name) }
  switch (field.type) {
    case 'boolean':
      return value === true || value === 'true'
    case 'number': {
      if (value === '' || value === null || value === undefined) return null
      const n = Number(value)
      return Number.isFinite(n) ? n : fail('must be a number')
    }
    case 'list':
      return toList(value, ',')
    case 'lines':
      return toList(value, '\n')
    case 'refs':
      return toList(value, ',').filter((v) => ID.test(v))
    case 'repeater':
      return (Array.isArray(value) ? value.slice(0, 50) : []).map((row) => cleanFields(field.fields, row))
    case 'richtext': {
      const html = String(value ?? '')
      if (html.length > MAX.richtext) fail('is too long')
      return cleanHtml(html)
    }
    case 'slug':
      return slugify(value)
    default: {
      const s = String(value ?? '').trim()
      if (!s) return ''
      if (s.length > (MAX[field.type] ?? 1000)) fail('is too long')
      if (['url', 'image', 'file'].includes(field.type) && !SAFE_URL.test(s)) {
        fail('use a link starting with https://, mailto:, tel:, # or /')
      }
      if (field.type === 'color' && !/^#[0-9a-f]{6}$/i.test(s)) fail('must look like #2563eb')
      if (field.type === 'select' && !field.options.includes(s)) fail(`"${s}" is not an option`)
      if (field.type === 'ref' && !ID.test(s)) fail('choose from the list')
      return s
    }
  }
}

function cleanFields(fields, input = {}) {
  const out = {}
  for (const field of fields) {
    out[field.name] = clean(field, input?.[field.name])
    if (field.required && !out[field.name]) {
      throw new ValidationError(`${field.label} is required`, field.name)
    }
  }
  // A total is checked against the score it is for.
  for (const field of fields.filter((f) => f.percentOf)) {
    const score = out[field.percentOf]
    const total = out[field.name]
    if (score === null && total === null) continue
    if (score === null || total === null) {
      throw new ValidationError('Fill in both the obtained score and the total, or leave both empty', field.name)
    }
    if (total <= 0 || score < 0 || score > total) {
      throw new ValidationError('The obtained score must be between 0 and the total', field.name)
    }
  }
  return out
}

module.exports = { cleanFields, slugify, ValidationError }
