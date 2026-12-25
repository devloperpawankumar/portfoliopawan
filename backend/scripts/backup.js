// Exports every collection to backups/<time>/ (ignored by git: it holds visitors' messages).
//   node scripts/backup.js                  back up
//   node scripts/backup.js --copy-to NAME   back up, then copy the data into database NAME
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')

async function main() {
  const target = process.argv[process.argv.indexOf('--copy-to') + 1]
  const copy = process.argv.includes('--copy-to')
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  const source = mongoose.connection.db
  if (copy && (!target || target === source.databaseName)) throw new Error('Give a different database name after --copy-to')

  const dir = path.join(__dirname, '..', 'backups', new Date().toISOString().replace(/[:.]/g, '-'))
  fs.mkdirSync(dir, { recursive: true })
  const { EJSON } = mongoose.mongo.BSON

  for (const { name } of await source.listCollections().toArray()) {
    const docs = await source.collection(name).find().toArray()
    fs.writeFileSync(path.join(dir, `${name}.json`), EJSON.stringify(docs, { relaxed: false }))
    console.log(`${name}: ${docs.length} saved`)
    if (copy && docs.length) {
      const dest = mongoose.connection.getClient().db(target).collection(name)
      if (await dest.countDocuments()) console.log(`  ${target}.${name} is not empty, left as it is`)
      else await dest.insertMany(docs)
    }
  }
  console.log(`Backup written to ${dir} (database "${source.databaseName}")`)
}

main()
  .catch((err) => { console.error(err.message); process.exitCode = 1 })
  .finally(() => mongoose.disconnect())
