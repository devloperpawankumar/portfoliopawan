// Upgrades existing content to the new structure.
//   node scripts/migrate.js           show what would change
//   node scripts/migrate.js --apply   make the changes (run scripts/backup.js first)
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const store = require('../lib/store')
const { migrate } = require('../lib/migrate')

async function main() {
  const dryRun = !process.argv.includes('--apply')
  await store.connect()
  console.log(`Database: ${mongoose.connection.db.databaseName}${dryRun ? ' (dry run, nothing is written)' : ''}`)
  await migrate(store, { dryRun, log: (line) => console.log(' ', line) })
  console.log(dryRun ? 'Run again with --apply to make these changes.' : 'Done.')
}

main()
  .catch((err) => { console.error(err.message); process.exitCode = 1 })
  .finally(() => mongoose.disconnect())
