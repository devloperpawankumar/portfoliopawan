// Uploads go to Cloudinary when CLOUDINARY_URL is set, otherwise into the database.

const TYPES = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
  'image/png': (b) => b.toString('hex', 0, 4) === '89504e47',
  'image/gif': (b) => b.toString('ascii', 0, 3) === 'GIF',
  'image/webp': (b) => b.toString('ascii', 8, 12) === 'WEBP',
  'application/pdf': (b) => b.toString('ascii', 0, 4) === '%PDF',
}

// SVG is left out on purpose: it can carry scripts.
const isAllowed = (contentType, buffer) => Boolean(TYPES[contentType]?.(buffer))

function uploadToCloudinary(buffer) {
  const { v2: cloudinary } = require('cloudinary')
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'portfolio', resource_type: 'auto' }, (err, result) =>
        err ? reject(err) : resolve(result.secure_url))
      .end(buffer)
  })
}

async function saveUpload(store, { buffer, contentType, filename }) {
  if (process.env.CLOUDINARY_URL) return uploadToCloudinary(buffer)
  const id = await store.saveMedia({ data: buffer, contentType, filename })
  return `/api/media/${id}`
}

module.exports = { TYPES: Object.keys(TYPES), isAllowed, saveUpload }
