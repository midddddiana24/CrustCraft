const nodemailer = require('nodemailer');

const escapeHtml = (str) => {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
};

// Create transporter with Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

// Test the transporter connection
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email transporter error:', error);
  } else {
    console.log('✅ Email transporter is ready to send');
  }
});

// Function to send order confirmation email
const sendOrderConfirmation = async (orderData) => {
  try {
    const { customerEmail, customerName, orderId, total, items, fullItems, orderType, address } = orderData;
    
    // Use fullItems array if available, otherwise fall back to items
    const itemsArray = fullItems || items || [];
    
    const itemsList = (Array.isArray(itemsArray) ? itemsArray : []).map(item => 
      `<tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.emoji || '🍔'} ${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">x${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₱${(item.price * item.quantity).toLocaleString()}</td>
      </tr>`
    ).join('');

    const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
      <div style="background-color: #0A0A0A; color: white; padding: 20px; border-radius: 10px; max-width: 600px; margin: 0 auto;">
        
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="margin: 0; font-size: 32px; background: linear-gradient(135deg, #FF6B35, #F7931E); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">🍔 CrustCraft</h1>
          <p style="color: rgba(255,255,255,0.6); margin: 10px 0 0 0;">Your Order is Confirmed!</p>
        </div>

        <div style="background-color: #111111; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
          <p style="color: rgba(255,255,255,0.7); margin: 0 0 15px 0;">Dear ${escapeHtml(customerName)},</p>
          <p style="color: rgba(255,255,255,0.6);">Thank you for ordering from CrustCraft! Your order has been received and is being prepared with love.</p>
          
          <div style="background-color: rgba(255,107,53,0.1); border-left: 4px solid #FF6B35; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; color: #FF6B35; font-weight: bold;">ORDER ID: ${orderId}</p>
            <p style="margin: 5px 0 0 0; color: rgba(255,255,255,0.6); font-size: 14px;">Status: <span style="color: #4ade80;">✅ Confirmed</span></p>
          </div>

          <h3 style="color: white; margin: 20px 0 10px 0; font-size: 16px;">Order Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            ${itemsList}
          </table>

          <div style="margin-top: 20px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 15px; color: rgba(255,255,255,0.7);">
            <div style="display: flex; justify-content: space-between; margin: 8px 0;">
              <span>Subtotal:</span>
              <span>₱${(Array.isArray(itemsArray) ? itemsArray : []).reduce((s, i) => s + (i.price * i.quantity), 0).toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 8px 0;">
              <span>Delivery Fee:</span>
              <span>${orderType === 'pickup' ? '₱0 (Pickup)' : '₱59'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 8px 0; color: white; font-weight: bold; font-size: 16px;">
              <span>Total:</span>
              <span style="color: #FF6B35;">₱${total.toLocaleString()}</span>
            </div>
          </div>

          <h3 style="color: white; margin: 20px 0 10px 0; font-size: 16px;">${orderType === 'delivery' ? '📍 Delivery Address' : '🏪 Pickup Details'}</h3>
          <p style="color: rgba(255,255,255,0.6); margin: 0;">
            ${orderType === 'delivery' ? address : 'Your order will be ready for pickup at our store. Please arrive within 15-20 minutes.'}
          </p>

          <div style="background-color: rgba(16,185,129,0.1); border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0; color: #10b981; font-weight: bold;">⏱️ Estimated Time</p>
            <p style="margin: 5px 0 0 0; color: rgba(255,255,255,0.6); font-size: 14px;">
              ${orderType === 'pickup' ? '15-20 minutes' : '30-45 minutes'}
            </p>
          </div>

          <p style="color: rgba(255,255,255,0.5); font-size: 14px; margin-top: 20px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.1);">
            Thank you for choosing CrustCraft! We appreciate your order. 🍕❤️
          </p>
        </div>

        <div style="text-align: center; color: rgba(255,255,255,0.4); font-size: 12px; margin-top: 20px;">
          <p>This is an automated email. Please do not reply.</p>
          <p>For support: support@crustcraft.com</p>
        </div>
      </div>
    </div>
    `;

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: customerEmail,
      subject: `🎉 Order Confirmed! - CrustCraft Order #${orderId}`,
      html: htmlContent,
    };

    console.log('📤 Attempting to send confirmation email to:', customerEmail);
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.response);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    return { success: false, error: error.message };
  }
};

// Function to send order status update email
const sendOrderStatusUpdate = async (orderData) => {
  try {
    const { customerEmail, customerName, orderId, status } = orderData;

    const statusMessages = {
      preparing: '👨‍🍳 Your order is being prepared in our kitchen!',
      out_for_delivery: '🚗 Your order is on its way!',
      completed: '✅ Your order has been delivered! Thank you for ordering!',
      pending: '⏳ Your order has been confirmed and is queued.',
      cancelled: '❌ Your order has been cancelled.',
    };

    const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
      <div style="background-color: #0A0A0A; color: white; padding: 20px; border-radius: 10px; max-width: 600px; margin: 0 auto;">
        
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="margin: 0; font-size: 32px;">🍔 CrustCraft</h1>
        </div>

        <div style="background-color: #111111; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 20px; text-align: center;">
          <h2 style="color: white; margin: 0 0 10px 0; font-size: 24px;">Order Status Update</h2>
          
          <div style="background-color: rgba(255,107,53,0.15); border: 2px solid #FF6B35; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="margin: 0; color: rgba(255,255,255,0.6);">Order ID: <strong>${orderId}</strong></p>
            <p style="margin: 10px 0 0 0; color: white; font-size: 18px;">${statusMessages[status] || statusMessages.pending}</p>
          </div>

          <p style="color: rgba(255,255,255,0.6);">Hi ${escapeHtml(customerName)},</p>
          <p style="color: rgba(255,255,255,0.5);">Thank you for your patience. We'll notify you again when your order is ready!</p>
        </div>
      </div>
    </div>
    `;

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: customerEmail,
      subject: `📦 Order Update - ${orderId} is ${status.replace('_', ' ')}!`,
      html: htmlContent,
    };

    console.log('📤 Attempting to send status email to:', customerEmail, 'Status:', status);
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Status email sent successfully:', info.response);
    return { success: true, message: 'Status email sent' };
  } catch (error) {
    console.error('❌ Status email failed:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    return { success: false, error: error.message };
  }
};

// Function to send admin notification alert
const sendAdminNotificationAlert = async (notificationData) => {
  try {
    const { customerName, customerEmail, orderId, message, type, priority, adminEmail } = notificationData;

    const typeEmojis = {
      issue: '⚠️ Issue Reported',
      delay: '⏱️ Delay Complaint',
      wrong: '❌ Wrong Item Report',
      quality: '🍔 Quality Issue',
      other: '💬 Customer Inquiry'
    };

    const priorityColors = {
      low: { color: '#10b981', label: 'Low' },
      normal: { color: '#f59e0b', label: 'Normal' },
      high: { color: '#ef4444', label: 'High' }
    };

    const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
      <div style="background-color: #0A0A0A; color: white; padding: 20px; border-radius: 10px; max-width: 600px; margin: 0 auto;">
        
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="margin: 0; font-size: 32px;">🍔 CrustCraft Admin</h1>
          <p style="color: rgba(255,255,255,0.6); margin: 10px 0 0 0;">New Customer Notification</p>
        </div>

        <div style="background-color: #111111; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
          
          <div style="background-color: rgba(255,107,53,0.15); border-left: 4px solid #FF6B35; padding: 15px; margin-bottom: 20px; border-radius: 4px;">
            <p style="margin: 0; color: #FF6B35; font-weight: bold; font-size: 16px;">${typeEmojis[type] || typeEmojis.other}</p>
            <p style="margin: 8px 0 0 0; color: rgba(255,255,255,0.6); font-size: 14px;">Order ID: <strong>${orderId}</strong></p>
          </div>

          <div style="background-color: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="margin: 0 0 5px 0; color: rgba(255,255,255,0.5); font-size: 12px;">CUSTOMER INFO</p>
            <p style="margin: 5px 0 0 0; color: white; font-weight: bold;">${escapeHtml(customerName)}</p>
            <p style="margin: 5px 0 0 0; color: rgba(255,255,255,0.6); font-size: 14px;">${customerEmail}</p>
          </div>

          <div style="background-color: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="margin: 0 0 5px 0; color: rgba(255,255,255,0.5); font-size: 12px;">PRIORITY: <span style="color: ${priorityColors[priority].color}; font-weight: bold;">${priorityColors[priority].label.toUpperCase()}</span></p>
            <p style="margin: 8px 0 0 0; color: white; line-height: 1.6;">${message}</p>
          </div>

          <a href="http://localhost:5173/admin-dashboard?tab=notifications" style="display: inline-block; background: linear-gradient(135deg, #FF6B35, #F7931E); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 15px;">View in Admin Panel</a>
        </div>

        <div style="text-align: center; color: rgba(255,255,255,0.4); font-size: 12px; margin-top: 20px;">
          <p>This is an automated notification from CrustCraft Admin System.</p>
          <p>Timestamp: ${new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
    `;

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: adminEmail || process.env.GMAIL_USER,
      subject: `🔔 ${typeEmojis[type] || 'New Notification'} - Order #${orderId} - ${escapeHtml(customerName)}`,
      html: htmlContent,
    };

    console.log('📤 Sending admin notification email to:', adminEmail || process.env.GMAIL_USER);
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Admin notification email sent:', info.response);
    return { success: true, message: 'Admin notification sent' };
  } catch (error) {
    console.error('❌ Admin notification email failed:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = { sendOrderConfirmation, sendOrderStatusUpdate, sendAdminNotificationAlert, transporter };
