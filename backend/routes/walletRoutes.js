const express = require('express');
const router = express.Router();
const {
  getWallet,
  deposit,
  withdraw,
  getTransactions,
} = require('../controllers/walletController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getWallet);
router.post('/deposit', deposit);
router.post('/withdraw', withdraw);
router.get('/transactions', getTransactions);

module.exports = router;
