require('dotenv').config();
const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

client.messages.create({
  body: '🍕 CrustBurger SMS Test! Notifications are working!',
  from: process.env.TWILIO_PHONE_NUMBER,
  to:   process.env.ADMIN_PHONE,
}).then(msg => {
  console.log('✅ SMS sent! SID:', msg.sid);
  console.log('Check your phone!');
}).catch(err => {
  console.error('❌ Error:', err.message);
});