const mongoose = require('mongoose');

const adminWalletSchema = new mongoose.Schema(
  {
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
    transactions: [
      {
        type: {
          type: String,
          enum: ['commission', 'penalty'],
          required: true,
        },
        amount: {
          type: Number,
          required: true,
        },
        description: {
          type: String,
          required: true,
        },
        reference: {
          type: mongoose.Schema.Types.ObjectId,
          refPath: 'transactions.referenceModel',
        },
        referenceModel: {
          type: String,
          enum: ['Exchange', 'User'],
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Helper to credit admin user's wallet
const creditAdminUserWallet = async (amount, description, type, referenceId, referenceModel) => {
  const User = mongoose.model('User');
  const Transaction = mongoose.model('Transaction');
  
  // Find admin user
  const admin = await User.findOne({ isAdmin: true });
  if (admin) {
    // Add to admin's available balance
    admin.wallet.available += amount;
    await admin.save();
    
    // Create transaction record
    await Transaction.create({
      user: admin._id,
      type: type === 'commission' ? 'commission_credit' : 'penalty_credit',
      amount: amount,
      description: description,
      reference: referenceId,
      referenceModel: referenceModel,
      balanceAfter: {
        available: admin.wallet.available,
        locked: admin.wallet.locked,
      },
    });
  }
};

// Ensure only one admin wallet document exists
adminWalletSchema.statics.getWallet = async function () {
  let wallet = await this.findOne();
  if (!wallet) {
    wallet = await this.create({ balance: 0, transactions: [] });
  }
  return wallet;
};

// Add commission to admin wallet AND admin user's wallet
adminWalletSchema.methods.addCommission = async function (amount, description, exchangeId) {
  this.balance += amount;
  this.transactions.push({
    type: 'commission',
    amount,
    description,
    reference: exchangeId,
    referenceModel: 'Exchange',
  });
  
  // Also credit admin user's wallet
  await creditAdminUserWallet(amount, description, 'commission', exchangeId, 'Exchange');
  
  return this.save();
};

// Add penalty to admin wallet AND admin user's wallet
adminWalletSchema.methods.addPenalty = async function (amount, description, userId) {
  this.balance += amount;
  this.transactions.push({
    type: 'penalty',
    amount,
    description,
    reference: userId,
    referenceModel: 'User',
  });
  
  // Also credit admin user's wallet
  await creditAdminUserWallet(amount, description, 'penalty', userId, 'User');
  
  return this.save();
};

module.exports = mongoose.model('AdminWallet', adminWalletSchema);
