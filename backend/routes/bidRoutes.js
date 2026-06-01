const express = require('express');
const router = express.Router();
const {
  placeBid,
  getMyBids,
  getProductBids,
} = require('../controllers/bidController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/product/:productId', getProductBids);

// Protected routes
router.use(protect);

router.post('/:productId', placeBid);
router.get('/my-bids', getMyBids);

module.exports = router;
