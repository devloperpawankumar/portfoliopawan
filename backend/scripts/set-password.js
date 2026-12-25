// Creates the admin account, or resets its password, from ADMIN_EMAIL / ADMIN_PASSWORD in .env.
//   node scripts/set-password.js
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const store = require('../lib/store')
const { hashPassword, MIN_PASSWORD } = require('../lib/auth')

async function main() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env
  if (!email || !password) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env')
  if (password.length < MIN_PASSWORD) throw new Error(`ADMIN_PASSWORD needs at least ${MIN_PASSWORD} characters`)
  await store.connect()
  await store.saveUser({ email, passwordHash: await hashPassword(password) })
  console.log(`Password set for ${email} in database "${mongoose.connection.db.databaseName}"`)
}

main()
  .catch((err) => { console.error(err.message); process.exitCode = 1 })
  .finally(() => mongoose.disconnect())
