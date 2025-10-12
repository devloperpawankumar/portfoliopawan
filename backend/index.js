const express=require("express")
const nodemailer= require("nodemailer")
const cors=require("cors")
const app=express()
require('dotenv').config()
app.use(express.json())

// cors policy

app.use(cors({
  origin: 'https://pawanportfolio-plum.vercel.app',
  methods: ['GET', 'POST'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Extra manual headers (Vercel sometimes requires this
const port=process.env.PORT;
// hh

// hi
app.get("/",(req,res)=>{
    res.send("welcome it is working")
})

app.post("/send-email",async(req,res)=>{
    const{name,email,subject,message}=req.body;
    console.log('Request received:', req.body)
    console.log('Environment check - USER:', process.env.USER ? 'Set' : 'Not set')
    console.log('Environment check - PASS:', process.env.PASS ? 'Set' : 'Not set')

   const transpoter= nodemailer.createTransport({

        service: 'gmail',
        auth:{
            user:process.env.USER,
            pass:process.env.PASS
        }

   
    })

        const mailOptions = {
  from: email, // User's email
  to: process.env.USER, // Your email
  subject: `📨 Portfolio Contact: ${subject}`,
  text: `
You received a message from your Portfolio Website!

👤 Name: ${name}
📧 Email: ${email}
📝 Message: 
${message}
  `
};
  try {
    await transpoter.sendMail(mailOptions)
    
    res.status(200).json({message:'email sent Successfully'})
    
    
  } catch (err) {
    console.error('Email sending error:', err)
    res.status(500).json({
      message:'Error in sending Email',
      error: err.message
    })
    
  }


})

app.listen(port,()=>{
    console.log(`server is listing on port ${process.env.PORT}`)

})