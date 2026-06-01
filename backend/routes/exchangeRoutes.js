const express = require('express');
const router = express.Router();
const {
  getMyExchanges,
  getExchange,
  confirmExchange,
  cancelExchange,
  rateExchange,
  getReceipt,
} = require('../controllers/exchangeController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getMyExchanges);
router.get('/:id', getExchange);
router.post('/:id/confirm', confirmExchange);
router.post('/:id/cancel', cancelExchange);
router.post('/:id/rate', rateExchange);
router.get('/:id/receipt', getReceipt);

module.exports = router;
