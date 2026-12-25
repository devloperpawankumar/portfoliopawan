// Files go to Cloudinary when CLOUDINARY_URL is set, otherwise into the database.

const TYPES = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
  'image/png': (b) => b.toString('hex', 0, 4) === '89504e47',
  'image/gif': (b) => b.toString('ascii', 0, 3) === 'GIF',
  'image/webp': (b) => b.toString('ascii', 8, 12) === 'WEBP',
  'application/pdf': (b) => b.toString('ascii', 0, 4) === '%PDF',
}

// SVG is left out on purpose: it can carry scripts.
const isAllowed = (contentType, buffer) => Boolean(TYPES[contentType]?.(buffer))

const cloudinary = () => require('cloudinary').v2

function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    cloudinary().uploader
      .upload_stream({ folder: 'portfolio', resource_type: 'auto' }, (err, result) =>
        err ? reject(err) : resolve(result))
      .end(buffer)
  })
}

// Returns the fields to store for a new or replaced file.
async function storeFile({ buffer, contentType, filename }) {
  const fields = { filename, contentType, size: buffer.length, url: '', publicId: '', data: undefined }
  if (!process.env.CLOUDINARY_URL) return { ...fields, data: buffer }
  const result = await uploadToCloudinary(buffer)
  return { ...fields, url: result.secure_url, publicId: `${result.resource_type}:${result.public_id}` }
}

async function removeFile(publicId) {
  if (!publicId || !process.env.CLOUDINARY_URL) return
  const [resourceType, ...rest] = publicId.split(':')
  await cloudinary().uploader.destroy(rest.join(':'), { resource_type: resourceType })
}

module.exports = { TYPES: Object.keys(TYPES), isAllowed, storeFile, removeFile }
