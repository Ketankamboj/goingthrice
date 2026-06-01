const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getPendingProducts,
  approveProduct,
  rejectProduct,
  removeProduct,
  getUsers,
  toggleBanUser,
  warnUser,
  deleteUser,
  getTransactions,
  getAdminWallet,
  getAllProducts,
  getAllExchanges,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All routes require authentication and admin access
router.use(protect);
router.use(adminOnly);

// Dashboard
router.get('/dashboard', getDashboard);

// Products
router.get('/products', getAllProducts);
router.get('/products/pending', getPendingProducts);
router.put('/products/:id/approve', approveProduct);
router.put('/products/:id/reject', rejectProduct);
router.delete('/products/:id', removeProduct);

// Users
router.get('/users', getUsers);
router.put('/users/:id/ban', toggleBanUser);
router.put('/users/:id/warn', warnUser);
router.delete('/users/:id', deleteUser);

// Transactions
router.get('/transactions', getTransactions);

// Exchanges
router.get('/exchanges', getAllExchanges);

// Admin Wallet
router.get('/wallet', getAdminWallet);

module.exports = router;
