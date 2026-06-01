const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  createProduct,
  getProducts,
  getProduct,
  getMyListings,
  getCategories,
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../uploads');
const productsDir = path.join(uploadDir, 'products');
const certificatesDir = path.join(uploadDir, 'certificates');

[uploadDir, productsDir, certificatesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure multer for local disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'certificate') {
      cb(null, certificatesDir);
    } else {
      cb(null, productsDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WebP and PDF are allowed.'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Public routes
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProduct);

// Protected routes
router.use(protect);

router.post(
  '/',
  upload.fields([
    { name: 'images', maxCount: 5 },
    { name: 'certificate', maxCount: 1 },
  ]),
  createProduct
);
router.get('/user/my-listings', getMyListings);
router.get('/user/watchlist', getWatchlist);
router.post('/:id/watchlist', addToWatchlist);
router.delete('/:id/watchlist', removeFromWatchlist);

module.exports = router;
