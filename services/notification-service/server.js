const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const twilio = require('twilio');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = 3003;

app.use(cors());
app.use(bodyParser.json());

// Twilio configuration
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

const TWILIO_PHONE = process.env.TWILIO_PHONE_NUMBER;

// Email configuration
const emailTransporter = process.env.EMAIL_USER && process.env.EMAIL_PASS
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })
  : null;

let notifications = [];
let notificationIdCounter = 1;

// Send SMS
async function sendSMS(phone, message) {
  if (!twilioClient || !TWILIO_PHONE) {
    console.log('⚠️ Twilio not configured. SMS simulated:');
    console.log(`   To: ${phone}`);
    console.log(`   Message: ${message}`);
    return { success: true, simulated: true };
  }
  
  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: TWILIO_PHONE,
      to: phone
    });
    console.log(`✅ SMS sent to ${phone} - SID: ${result.sid}`);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('❌ SMS error:', error.message);
    throw error;
  }
}

// Send Email
async function sendEmail(to, subject, html) {
  if (!emailTransporter) {
    console.log('⚠️ Email not configured. Email simulated:');
    console.log(`   To: ${to}`);
    console.log(`   Subject: ${subject}`);
    return { success: true, simulated: true };
  }
  
  try {
    const info = await emailTransporter.sendMail({
      from: `"CrustCraft Pizza 🍕" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: html
    });
    console.log(`✅ Email sent to ${to}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error.message);
    throw error;
  }
}

// Email HTML template
function generateEmailHTML(data) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px; }
        .container { background-color: white; border-radius: 10px; padding: 30px; max-width: 600px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%); color: white; padding: 20px; border-radius: 10px; text-align: center; }
        .content { padding: 20px; }
        .order-id { font-size: 24px; font-weight: bold; color: #FF6B35; }
        .footer { text-align: center; color: #888; margin-top: 20px; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🍕 Order Confirmed!</h1>
        </div>
        <div class="content">
          <h2>Hi ${data.userName}! 👋</h2>
          <p>Thank you for choosing CrustCraft!</p>
          <p class="order-id">Order ID: ${data.orderId}</p>
          <p><strong>Pizza:</strong> ${data.pizzaType} (${data.size})</p>
          <p><strong>Total:</strong> ₱${data.price}</p>
          <p>${data.message}</p>
        </div>
        <div class="footer">
          <p>CrustCraft Pizza | Freshly Made, Delivered Hot 🔥</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

app.get('/health', (req, res) => {
  res.json({
    service: 'Notification Service',
    status: 'healthy',
    twilioConfigured: !!twilioClient,
    emailConfigured: !!emailTransporter
  });
});

app.get('/notifications', (req, res) => {
  console.log('📋 GET /notifications');
  res.json({ success: true, count: notifications.length, data: notifications });
});

app.post('/notify', async (req, res) => {
  console.log('📨 POST /notify - Sending notification');
  const { event, userId, userName, userEmail, userPhone, orderId, message, ...otherData } = req.body;
  
  if (!event || !message) {
    return res.status(400).json({ success: false, message: 'event and message required' });
  }
  
  const notification = {
    id: notificationIdCounter++,
    event,
    userId,
    userName,
    userEmail,
    userPhone,
    orderId,
    message,
    smsStatus: null,
    emailStatus: null,
    createdAt: new Date().toISOString()
  };
  
  const results = { sms: null, email: null };
  
  // Send SMS
  if (userPhone) {
    try {
      console.log(`📱 Sending SMS to ${userPhone}...`);
      const smsResult = await sendSMS(userPhone, message);
      notification.smsStatus = smsResult.simulated ? 'simulated' : 'sent';
      results.sms = smsResult;
    } catch (error) {
      notification.smsStatus = 'failed';
      results.sms = { success: false, error: error.message };
    }
  }
  
  // Send Email
  if (userEmail) {
    try {
      console.log(`📧 Sending email to ${userEmail}...`);
      const subject = `🍕 Order Confirmed - ${orderId}`;
      const html = generateEmailHTML({ userName, orderId, message, ...otherData });
      const emailResult = await sendEmail(userEmail, subject, html);
      notification.emailStatus = emailResult.simulated ? 'simulated' : 'sent';
      results.email = emailResult;
    } catch (error) {
      notification.emailStatus = 'failed';
      results.email = { success: false, error: error.message };
    }
  }
  
  notifications.push(notification);
  
  console.log('✅ Notification processed');
  console.log(`   SMS: ${notification.smsStatus || 'not sent'}`);
  console.log(`   Email: ${notification.emailStatus || 'not sent'}`);
  
  res.status(201).json({
    success: true,
    message: 'Notification processed',
    data: { notification, results }
  });
});

app.listen(PORT, () => {
  console.log('🍕 ================================');
  console.log('🍕 CrustCraft Notification Service');
  console.log(`🚀 Running on http://localhost:${PORT}`);
  console.log(`📱 Twilio: ${twilioClient ? '✅ Configured' : '⚠️ Not configured'}`);
  console.log(`📧 Email: ${emailTransporter ? '✅ Configured' : '⚠️ Not configured'}`);
  console.log('🍕 ================================');
});