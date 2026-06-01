const jwt = require('jsonwebtoken');
const User = require('../models/User');

const socketHandler = (io) => {
  // Authentication middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        if (user) {
          socket.user = user;
        }
      }
      next();
    } catch (error) {
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Join product room for live updates
    socket.on('joinProduct', (productId) => {
      socket.join(`product:${productId}`);
      console.log(`User joined product room: ${productId}`);
    });

    // Leave product room
    socket.on('leaveProduct', (productId) => {
      socket.leave(`product:${productId}`);
      console.log(`User left product room: ${productId}`);
    });

    // Join user's personal room for notifications
    if (socket.user) {
      socket.join(`user:${socket.user._id}`);
      console.log(`User ${socket.user.name} joined personal room`);
    }

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.id}`);
    });
  });

  // Helper function to emit to specific product room
  io.emitToProduct = (productId, event, data) => {
    io.to(`product:${productId}`).emit(event, data);
  };

  // Helper function to emit to specific user
  io.emitToUser = (userId, event, data) => {
    io.to(`user:${userId}`).emit(event, data);
  };

  return io;
};

module.exports = socketHandler;
