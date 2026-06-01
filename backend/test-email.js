// Test Email Service
// Run this script to test if emails are working: node test-email.js

require('dotenv').config();
const { sendEmail, smsTemplates } = require('./utils/sendSMS');

const testEmail = async () => {
  console.log('🧪 Testing Email Service...\n');
  
  // Check if credentials are configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('❌ EMAIL_USER and EMAIL_PASS not configured in .env file');
    console.log('\nPlease add the following to your .env file:');
    console.log('EMAIL_USER=your-email@gmail.com');
    console.log('EMAIL_PASS=your-app-password');
    console.log('\nTo get an App Password:');
    console.log('1. Go to your Google Account settings');
    console.log('2. Navigate to Security > 2-Step Verification');
    console.log('3. Scroll to "App passwords" and create one');
    return;
  }
  
  console.log('📧 Email Configuration:');
  console.log(`   User: ${process.env.EMAIL_USER}`);
  console.log(`   Pass: ${'*'.repeat(process.env.EMAIL_PASS.length)}`);
  console.log('');
  
  // Test 1: Simple email
  console.log('Test 1: Sending simple test email...');
  const result1 = await sendEmail(
    process.env.EMAIL_USER, // Send to yourself for testing
    'Test Email',
    'This is a test email from GoingThrice. If you receive this, your email service is working correctly! ✅'
  );
  
  if (result1.success) {
    console.log('✅ Test 1 passed: Simple email sent successfully\n');
  } else {
    console.error('❌ Test 1 failed:', result1.error);
    if (result1.code === 'EAUTH') {
      console.log('\n🔧 Authentication Error - Possible solutions:');
      console.log('   1. Make sure you are using an App Password, not your regular Gmail password');
      console.log('   2. Enable 2-Step Verification in your Google Account');
      console.log('   3. Generate a new App Password');
      console.log('   4. Check if "Less secure app access" is needed (not recommended)');
    } else if (result1.code === 'ECONNECTION') {
      console.log('\n🔧 Connection Error - Possible solutions:');
      console.log('   1. Check your internet connection');
      console.log('   2. Check if Gmail SMTP is blocked by firewall');
      console.log('   3. Try again in a few minutes');
    }
    return;
  }
  
  // Test 2: Email with template
  console.log('Test 2: Sending email with template (Outbid notification)...');
  const result2 = await sendEmail(
    process.env.EMAIL_USER,
    'Outbid Notification',
    smsTemplates.outbid('Antique Vase', 5000)
  );
  
  if (result2.success) {
    console.log('✅ Test 2 passed: Template email sent successfully\n');
  } else {
    console.error('❌ Test 2 failed:', result2.error, '\n');
  }
  
  // Test 3: Invalid email
  console.log('Test 3: Testing error handling with invalid email...');
  const result3 = await sendEmail(
    'invalid-email',
    'Test',
    'This should fail'
  );
  
  if (!result3.success) {
    console.log('✅ Test 3 passed: Invalid email rejected correctly\n');
  } else {
    console.log('⚠️  Test 3: Expected failure but got success\n');
  }
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Email service testing complete!');
  console.log(`📬 Check your inbox at ${process.env.EMAIL_USER}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  process.exit(0);
};

// Run test
testEmail().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
