require('dotenv').config()
const { createApp } = require('./lib/app')
const store = require('./lib/store')
const { sendContactMail } = require('./lib/mail')

const app = createApp({ store, sendMail: sendContactMail })

if (require.main === module) {
  const port = process.env.PORT || 5000
  app.listen(port, () => console.log(`server is listening on port ${port}`))
}

module.exports = app
