require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

transporter.sendMail({
  from: `"CrustBurger 🍕" <${process.env.GMAIL_USER}>`,
  to:   process.env.GMAIL_USER, // sends to yourself as a test
  subject: '✅ CrustBurger Email Test',
  html: `
    <div style="font-family: Arial; background: #0A0A0A; color: white; padding: 40px; border-radius: 16px;">
      <h1 style="color: #FF6B35;">It works! 🎉</h1>
      <p>Your CrustBurger email notifications are set up correctly.</p>
    </div>
  `,
}).then(() => {
  console.log('✅ Email sent successfully! Check your inbox.');
}).catch(err => {
  console.error('❌ Error:', err.message);
});