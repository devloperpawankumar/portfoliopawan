const nodemailer = require('nodemailer')

// MAIL_USER / MAIL_PASS are preferred: USER is already taken by the OS on many machines.
const credentials = () => ({
  user: process.env.MAIL_USER || process.env.USER,
  pass: process.env.MAIL_PASS || process.env.PASS,
})

async function sendContactMail({ name, email, subject, message }, to) {
  const auth = credentials()
  if (!auth.pass) throw new Error('Mail is not configured')
  await nodemailer.createTransport({ service: 'gmail', auth }).sendMail({
    from: auth.user,
    replyTo: email,
    to: to || auth.user,
    subject: `📨 Portfolio Contact: ${subject}`,
    text: `You received a message from your portfolio website.

👤 Name: ${name}
📧 Email: ${email}
📝 Message:
${message}`,
  })
}

module.exports = { sendContactMail }
