import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Routes
import authRoutes from './routes/auth.js';
import walletRoutes from './routes/wallet.js';
import transactionRoutes from './routes/transactions.js';
import cardRoutes from './routes/cards.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'XPay Backend is running' });
});

// Merchant payment endpoint
app.post('/api/pay', async (req, res) => {
  try {
    const { merchantId, amount, currency, userId } = req.body;
    
    res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      txId: 'TX' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase(),
      merchantId,
      amount,
      currency
    });
  } catch (error) {
    res.status(500).json({ message: 'Payment failed' });
  }
});

// Connect to MongoDB
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log('❌ MongoDB connection error:', error);
  });
