# GoingThrice - Antique Auction Platform

A full-stack MERN application for auctioning antique items with real-time bidding, wallet system, and local pickup exchange.

## Features

### For Buyers
- 🔍 Browse and search antique items by category, price, location
- 💰 Wallet-based bidding with automatic fund locking
- ⏱️ Real-time bid updates with Socket.io
- 📋 Watchlist to track favorite items
- 🤝 Local pickup exchange with 3-day deadline
- ⭐ Rate sellers after successful exchange
- 📄 PDF receipt generation with QR code

### For Sellers
- 📦 List antique items with images and certificate
- ⚙️ Set starting price and custom bid increments (1-20%)
- 📍 Specify pickup location
- 📊 Track bids on your listings
- 💵 Receive payment after successful exchange (minus 2% commission)

### For Admin
- ✅ Approve/reject product listings
- 👥 Manage users (promote to admin, delete)
- 💹 View all platform transactions
- 📈 Dashboard with platform statistics
- 💰 Admin wallet tracking commissions and penalties

## Tech Stack

### Backend
- Node.js + Express.js
- MongoDB with Mongoose
- Socket.io for real-time updates
- JWT authentication
- node-cron for scheduled tasks

### Frontend
- React 18 with Vite
- Tailwind CSS
- React Router v6
- Socket.io Client
- jsPDF for receipt generation
- QRCode for receipt verification

## Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your credentials:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/goingthrice
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

NODE_ENV=development
```

5. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open http://localhost:5173 in your browser


## Workflow

### Bidding Flow
1. Buyer adds money to wallet
2. Buyer places bid (amount + 2% commission locked)
3. If outbid, locked amount refunded
4. When auction ends, highest bidder wins
5. Exchange created between buyer and seller

### Exchange Flow
1. Both parties have 3 days to complete exchange
2. Meet at pickup location
3. Both confirm exchange in app
4. Seller receives payment (minus 2% commission)
5. Buyer's commission is deducted
6. Both can rate each other

### Penalties
- ₹1,000 penalty for cancellation
- ₹1,000 penalty if deadline expires
- Penalty goes to admin wallet

## Project Structure

```
bidding/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── walletController.js
│   │   ├── productController.js
│   │   ├── bidController.js
│   │   ├── exchangeController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Bid.js
│   │   ├── Transaction.js
│   │   ├── Exchange.js
│   │   ├── Rating.js
│   │   └── AdminWallet.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── walletRoutes.js
│   │   ├── productRoutes.js
│   │   ├── bidRoutes.js
│   │   ├── exchangeRoutes.js
│   │   └── adminRoutes.js
│   ├── socket/
│   │   └── socketHandler.js
│   ├── utils/
│   │   ├── sendSMS.js
│   │   ├── scheduler.js
│   │   └── errorHandler.js
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Footer.jsx
    │   │   ├── ProductCard.jsx
    │   │   └── CountdownTimer.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── SocketContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Products.jsx
    │   │   ├── ProductDetails.jsx
    │   │   ├── SellItem.jsx
    │   │   ├── Wallet.jsx
    │   │   ├── MyBids.jsx
    │   │   ├── MyListings.jsx
    │   │   ├── Watchlist.jsx
    │   │   ├── Exchanges.jsx
    │   │   ├── ExchangeDetails.jsx
    │   │   ├── Profile.jsx
    │   │   └── admin/
    │   │       ├── Dashboard.jsx
    │   │       ├── PendingApprovals.jsx
    │   │       ├── ManageUsers.jsx
    │   │       ├── Transactions.jsx
    │   │       └── Products.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── tailwind.config.js
    └── package.json
```
