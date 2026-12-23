// Keeps only fields declared in the schema and coerces them to the right type.

class ValidationError extends Error {}

// Blocks javascript:, data: and similar, which would run code when clicked.
const SAFE_URL = /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))|^[\w-]+(\/|\.[a-z0-9]+$)/i

function clean(field, value) {
  switch (field.type) {
    case 'boolean':
      return value === true || value === 'true'
    case 'number': {
      if (value === '' || value === null || value === undefined) return null
      const n = Number(value)
      if (!Number.isFinite(n)) throw new ValidationError(`${field.label} must be a number`)
      return n
    }
    case 'list': {
      const items = Array.isArray(value) ? value : String(value ?? '').split(',')
      return items.map((v) => String(v).trim()).filter(Boolean)
    }
    case 'repeater':
      return (Array.isArray(value) ? value : []).map((row) => cleanFields(field.fields, row))
    default: {
      const s = String(value ?? '').trim()
      if (!s) return ''
      if (['url', 'image', 'file'].includes(field.type) && !SAFE_URL.test(s)) {
        throw new ValidationError(`${field.label}: use a link starting with https://, mailto:, tel:, # or /`)
      }
      if (field.type === 'color' && !/^#[0-9a-f]{6}$/i.test(s)) {
        throw new ValidationError(`${field.label} must look like #a855f7`)
      }
      if (field.type === 'select' && !field.options.includes(s)) {
        throw new ValidationError(`${field.label}: "${s}" is not an option`)
      }
      return s
    }
  }
}

function cleanFields(fields, input = {}) {
  const out = {}
  for (const field of fields) {
    out[field.name] = clean(field, input?.[field.name])
    if (field.required && !out[field.name]) throw new ValidationError(`${field.label} is required`)
  }
  return out
}

module.exports = { cleanFields, ValidationError }
