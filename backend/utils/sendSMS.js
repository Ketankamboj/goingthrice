// Notification Utility
// Using Email (Gmail SMTP - completely free)

const nodemailer = require('nodemailer');

// Email transporter
let transporter = null;

// Helper function to escape HTML in user-generated content
const escapeHtml = (text) => {
  if (!text) return '';
  return text
    .toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const getTransporter = () => {
  if (!transporter && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS, // Use App Password, not regular password
        },
        // Add timeout and connection options
        connectionTimeout: 10000, // 10 seconds
        greetingTimeout: 5000, // 5 seconds
        socketTimeout: 20000, // 20 seconds
      });
      
      // Verify transporter configuration
      transporter.verify((error, success) => {
        if (error) {
          console.error('❌ Email transporter verification failed:', error.message);
          transporter = null;
        } else {
          console.log('✅ Email server is ready to send messages');
        }
      });
    } catch (error) {
      console.error('❌ Failed to create email transporter:', error.message);
      transporter = null;
    }
  }
  return transporter;
};

// Send Email notification
const sendEmail = async (toEmail, subject, message) => {
  // Validate email address
  if (!toEmail || !toEmail.includes('@')) {
    console.error('❌ Invalid email address:', toEmail);
    return { success: false, error: 'Invalid email address' };
  }

  const emailTransporter = getTransporter();
  
  if (!emailTransporter) {
    console.log('📧 Email Notification (Not configured - add EMAIL_USER and EMAIL_PASS to .env):');
    console.log(`   To: ${toEmail}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Message: ${message}`);
    console.log('---');
    return { success: true, mode: 'development' };
  }

  try {
    const info = await emailTransporter.sendMail({
      from: `"GoingThrice" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `GoingThrice - ${subject}`,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🏛️ GoingThrice</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0;">Antique Bidding Platform</p>
          </div>
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
            <h2 style="color: #1f2937; margin-top: 0;">${escapeHtml(subject)}</h2>
            <p style="font-size: 16px; color: #4b5563; line-height: 1.6;">${message}</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 25px 0;">
            <p style="font-size: 13px; color: #9ca3af; text-align: center; margin: 0;">
              This is an automated message from GoingThrice.<br>
              Please do not reply to this email.
            </p>
          </div>
          <div style="background: #f9fafb; padding: 20px; border-radius: 0 0 12px 12px; border: 1px solid #e5e7eb; border-top: none; text-align: center;">
            <p style="font-size: 12px; color: #6b7280; margin: 0;">
              © 2026 GoingThrice. All rights reserved.
            </p>
          </div>
        </div>
      `,
    });
    console.log(`✅ Email sent to ${toEmail} (MessageID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email Error:', error);
    // Return detailed error information
    return { 
      success: false, 
      error: error.message,
      code: error.code,
      command: error.command 
    };
  }
};

// Wrapper function (replaces sendSMS, now sends email)
const sendSMS = async (phoneNumber, message, userEmail = null) => {
  // If email is provided, send email
  if (userEmail) {
    const subject = message.includes(':') ? message.split(':')[0].replace('GoingThrice', '').trim() : 'Notification';
    return await sendEmail(userEmail, subject, message);
  }
  
  // No email provided - just log warning
  console.warn('⚠️  Notification (No email provided):');
  console.log(`   Phone: ${phoneNumber}`);
  console.log(`   Message: ${message}`);
  console.log('---');
  return { success: false, mode: 'no-email', warning: 'No email address provided' };
};

// Notification Templates
const smsTemplates = {
  outbid: (itemTitle, newAmount) =>
    `You've been outbid on "<strong>${itemTitle}</strong>".<br><br>New highest bid: <strong>₹${newAmount.toLocaleString()}</strong><br><br>Don't miss out - place a higher bid now!`,

  auctionEndingSoon: (itemTitle, timeLeft) =>
    `The auction for "<strong>${itemTitle}</strong>" is ending in <strong>${timeLeft}</strong>!<br><br>Don't miss your chance to win this item.`,

  auctionWon: (itemTitle, amount) =>
    `🎉 Congratulations! You won the auction for "<strong>${itemTitle}</strong>" at <strong>₹${amount.toLocaleString()}</strong>.<br><br>Please complete the exchange within 3 days to avoid penalties.`,

  itemSold: (itemTitle, amount) =>
    `Great news! Your item "<strong>${itemTitle}</strong>" has been sold for <strong>₹${amount.toLocaleString()}</strong>!<br><br>Please coordinate with the buyer to arrange pickup.`,

  itemNotSold: (itemTitle) =>
    `Unfortunately, no bids were placed on "<strong>${itemTitle}</strong>".<br><br>You can re-list the item anytime from your dashboard.`,

  exchangeReminder: (itemTitle, daysLeft) =>
    `⏰ Reminder: You have <strong>${daysLeft} day(s)</strong> left to complete the exchange for "<strong>${itemTitle}</strong>".<br><br>Please complete it soon to avoid penalties.`,

  exchangeConfirmed: (itemTitle) =>
    `✅ The exchange for "<strong>${itemTitle}</strong>" has been confirmed by both parties.<br><br>Transaction complete! Thank you for using GoingThrice.`,

  penaltyCharged: (amount, reason) =>
    `⚠️ A penalty of <strong>₹${amount}</strong> has been charged to your wallet.<br><br>Reason: ${reason}`,

  productApproved: (itemTitle) =>
    `✅ Great news! Your item "<strong>${itemTitle}</strong>" has been approved and is now <strong>live for bidding</strong>!<br><br>Share the link with potential buyers.`,

  productRejected: (itemTitle, reason) =>
    `❌ Your item "<strong>${itemTitle}</strong>" was not approved.<br><br>Reason: ${reason}<br><br>You can edit and resubmit the listing.`,
};

module.exports = { sendSMS, sendEmail, smsTemplates };
