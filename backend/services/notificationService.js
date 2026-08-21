const twilio   = require('twilio');
const nodemailer = require('nodemailer');

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ─── SEND SMS ───────────────────────────────────────────
const sendSMS = async (to, message) => {
  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
    });
    console.log('SMS sent:', result.sid);
    return result;
  } catch (err) {
    console.error('SMS error:', err.message);
  }
};

// ─── SEND EMAIL ─────────────────────────────────────────
const sendEmail = async (to, subject, html) => {
  try {
    const result = await transporter.sendMail({
      from: `"CrustBurger 🍕" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log('Email sent:', result.messageId);
    return result;
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

// ─── ORDER PLACED: Notify Customer ──────────────────────
const notifyCustomerOrderPlaced = async (order) => {
  const { customerName, customerPhone, customerEmail, orderId, items, total, orderType } = order;

  // SMS to customer
  if (customerPhone) {
    await sendSMS(
      customerPhone,
      `Hi ${customerName}! 🍕 Your CrustBurger order #${orderId} has been confirmed!\n` +
      `Total: ₱${total}\nType: ${orderType}\n` +
      `Estimated time: ${orderType === 'pickup' ? '15-20 mins' : '30-45 mins'}\nThank you! 🔥`
    );
  }

  // Email to customer
  if (customerEmail) {
    await sendEmail(
      customerEmail,
      `🍕 Order Confirmed! #${orderId} - CrustBurger`,
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0A0A0A; color: white; padding: 40px; border-radius: 16px;">
        <h1 style="color: #FF6B35; text-align: center;">Order Confirmed! 🎉</h1>
        <p style="color: #aaa; text-align: center;">Thanks <strong style="color:white">${customerName}</strong>, we're preparing your order!</p>

        <div style="background: #1A1A1A; border-radius: 12px; padding: 24px; margin: 24px 0;">
          <p style="color: #FF6B35; font-weight: bold; margin: 0 0 8px;">ORDER #${orderId}</p>
          <p style="color: #aaa; margin: 4px 0;">Type: <strong style="color:white">${orderType}</strong></p>
          <p style="color: #aaa; margin: 4px 0;">Estimated Time: <strong style="color:white">${orderType === 'pickup' ? '15-20 mins' : '30-45 mins'}</strong></p>
        </div>

        <div style="background: #1A1A1A; border-radius: 12px; padding: 24px; margin: 24px 0;">
          <p style="color: #FF6B35; font-weight: bold; margin: 0 0 16px;">ITEMS ORDERED</p>
          ${items.map(i => `
            <div style="display:flex; justify-content:space-between; padding: 8px 0; border-bottom: 1px solid #222;">
              <span>${i.emoji} ${i.name} (${i.size}) x${i.quantity}</span>
              <span style="color: #FF6B35;">₱${(i.price * i.quantity).toLocaleString()}</span>
            </div>
          `).join('')}
          <div style="display:flex; justify-content:space-between; margin-top: 16px;">
            <strong>Total</strong>
            <strong style="color: #FF6B35;">₱${total.toLocaleString()}</strong>
          </div>
        </div>

        <p style="color: #555; text-align: center; font-size: 12px;">CrustBurger · 123 Ayala Ave, Makati</p>
      </div>
      `
    );
  }
};

// ─── ORDER PLACED: Notify Admin ──────────────────────────
const notifyAdminNewOrder = async (order) => {
  const { customerName, customerPhone, orderId, items, total, orderType, address } = order;

  // SMS to admin
  await sendSMS(
    process.env.ADMIN_PHONE,
    `🔔 NEW ORDER #${orderId}!\n` +
    `Customer: ${customerName} (${customerPhone})\n` +
    `Items: ${items.map(i => `${i.name} x${i.quantity}`).join(', ')}\n` +
    `Total: ₱${total} · ${orderType.toUpperCase()}`
  );

  // Email to admin
  await sendEmail(
    process.env.ADMIN_EMAIL,
    `🔔 New Order #${orderId} - ₱${total}`,
    `
    <div style="font-family: Arial, sans-serif; max-width: 600px; background: #0A0A0A; color: white; padding: 40px; border-radius: 16px;">
      <h1 style="color: #FF6B35;">New Order Received! 🔔</h1>
      <p><strong>Order ID:</strong> #${orderId}</p>
      <p><strong>Customer:</strong> ${customerName}</p>
      <p><strong>Phone:</strong> ${customerPhone}</p>
      <p><strong>Type:</strong> ${orderType}</p>
      ${address ? `<p><strong>Address:</strong> ${address}</p>` : ''}
      <p><strong>Items:</strong></p>
      <ul>
        ${items.map(i => `<li>${i.emoji} ${i.name} (${i.size}) x${i.quantity} — ₱${i.price * i.quantity}</li>`).join('')}
      </ul>
      <h2 style="color: #FF6B35;">Total: ₱${total}</h2>
    </div>
    `
  );
};

// ─── ORDER STATUS UPDATE ─────────────────────────────────
const notifyOrderStatusUpdate = async (customerPhone, customerEmail, orderId, status) => {
  const statusMessages = {
    preparing:  { emoji: '👨‍🍳', text: 'is being prepared',     eta: 'Ready soon!'         },
    ready:      { emoji: '✅', text: 'is ready!',              eta: 'Come pick it up!'    },
    on_the_way: { emoji: '🚗', text: 'is on the way!',         eta: 'Arriving in ~15 min' },
    delivered:  { emoji: '🎉', text: 'has been delivered!',    eta: 'Enjoy your meal!'    },
  };

  const s = statusMessages[status] || { emoji: '📦', text: `status: ${status}`, eta: '' };

  if (customerPhone) {
    await sendSMS(
      customerPhone,
      `${s.emoji} CrustBurger Order #${orderId} ${s.text}\n${s.eta}`
    );
  }

  if (customerEmail) {
    await sendEmail(
      customerEmail,
      `${s.emoji} Order #${orderId} Update - CrustBurger`,
      `
      <div style="font-family: Arial, sans-serif; background: #0A0A0A; color: white; padding: 40px; border-radius: 16px; text-align: center;">
        <div style="font-size: 64px;">${s.emoji}</div>
        <h1 style="color: #FF6B35;">Order #${orderId}</h1>
        <p style="font-size: 20px;">${s.text}</p>
        <p style="color: #aaa;">${s.eta}</p>
      </div>
      `
    );
  }
};

module.exports = {
  notifyCustomerOrderPlaced,
  notifyAdminNewOrder,
  notifyOrderStatusUpdate,
};