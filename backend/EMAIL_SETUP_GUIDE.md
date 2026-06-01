# Email Service Setup Guide

## Problem Identified

Your email service is **correctly implemented** but emails are not being sent because:

**The Gmail App Password is INVALID or EXPIRED**

## Solution: Generate a New Gmail App Password

Follow these steps carefully:

### Step 1: Enable 2-Step Verification

1. Go to your Google Account: https://myaccount.google.com/
2. Click on **Security** in the left sidebar
3. Scroll to **2-Step Verification**
4. If not enabled, click **Get Started** and follow the prompts
5. Complete the 2-Step Verification setup

### Step 2: Generate App Password

1. Stay on the Security page
2. Scroll down to find **App passwords** (appears only after 2-Step Verification is enabled)
3. Click on **App passwords**
4. You may need to verify your identity again
5. In the "Select app" dropdown, choose **Mail**
6. In the "Select device" dropdown, choose **Other (Custom name)**
7. Enter a name like "GoingThrice" or "Auction Platform"
8. Click **Generate**

### Step 3: Copy the App Password

1. Google will display a 16-character password (with spaces): `abcd efgh ijkl mnop`
2. **IMPORTANT**: Remove all spaces before using it
3. Example: `abcd efgh ijkl mnop` → `abcdefghijklmnop`

### Step 4: Update Your .env File

1. Open `backend/.env`
2. Update the `EMAIL_PASS` variable:

```env
EMAIL_USER=ketankamboj1980@gmail.com
EMAIL_PASS=abcdefghijklmnop
```

Replace `abcdefghijklmnop` with your actual 16-character app password (no spaces).

### Step 5: Test the Email Service

Run the test script:

```bash
cd backend
node test-email.js
```

If successful, you should see:
- ✅ Test 1 passed: Simple email sent successfully
- ✅ Test 2 passed: Template email sent successfully
- ✅ Test 3 passed: Invalid email rejected correctly

Check your inbox at ketankamboj1980@gmail.com for the test emails.

## Troubleshooting

### Error: "Invalid login"
- Make sure you're using an **App Password**, not your regular Gmail password
- Ensure 2-Step Verification is enabled
- Remove all spaces from the app password
- Generate a fresh app password

### Error: "ECONNECTION"
- Check your internet connection
- Verify Gmail SMTP is not blocked by your firewall
- Try again in a few minutes

### Error: "Username and Password not accepted"
- The App Password may have been revoked
- Generate a new App Password
- Make sure you're using the correct Gmail address

## What Was Fixed

I've improved the email service with:

1. ✅ **Better Error Handling**: Detailed error messages with specific error codes
2. ✅ **Connection Configuration**: Added timeouts and connection options
3. ✅ **Transporter Verification**: Validates SMTP connection on startup
4. ✅ **Email Validation**: Checks for valid email addresses before sending
5. ✅ **HTML Escaping**: Protects against HTML injection in subject lines
6. ✅ **Improved Logging**: Clear success/failure messages with message IDs
7. ✅ **Test Script**: Created test-email.js for easy testing

## Email Features in Your Project

Once configured, emails will be sent for:

### Real-time Notifications
- 📧 User gets outbid
- 📧 Admin approves/rejects product
- 📧 Exchange confirmed
- 📧 Cancellation penalties

### Scheduled Notifications
- 📧 Auction won (winner & seller)
- 📧 Auction ending in 1 hour
- 📧 Item not sold (no bids)
- 📧 Exchange deadline reminders (1-3 days)
- 📧 Expired exchange penalties

## Security Notes

- ✅ App Passwords are more secure than regular passwords
- ✅ You can revoke App Passwords anytime without changing your Gmail password
- ✅ Each App Password is unique to one application
- ⚠️ Never commit your .env file to version control (it's already in .gitignore)

## Need Help?

If you continue to have issues:
1. Try generating a new App Password
2. Check Google's help: https://support.google.com/mail/?p=BadCredentials
3. Ensure your Gmail account is active and not suspended
4. Try using a different Gmail account

---

**Status**: Email service code is ✅ WORKING, just needs valid credentials.
