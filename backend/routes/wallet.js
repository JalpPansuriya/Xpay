import express from 'express';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get wallet balances
router.get('/balance', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.status(200).json({ balances: user.balances });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Deposit funds
router.post('/deposit', authMiddleware, async (req, res) => {
  try {
    const { currency, amount } = req.body;
    
    if (!['BTC', 'ETH', 'USDT', 'INR'].includes(currency)) {
      return res.status(400).json({ message: 'Invalid currency' });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be positive' });
    }

    const user = await User.findById(req.userId);
    user.balances[currency] += parseFloat(amount);
    await user.save();

    res.status(200).json({ 
      message: 'Deposit successful',
      balances: user.balances 
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Withdraw funds
router.post('/withdraw', authMiddleware, async (req, res) => {
  try {
    const { currency, amount } = req.body;
    
    if (!['BTC', 'ETH', 'USDT', 'INR'].includes(currency)) {
      return res.status(400).json({ message: 'Invalid currency' });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be positive' });
    }

    const user = await User.findById(req.userId);
    
    if (user.balances[currency] < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    user.balances[currency] -= parseFloat(amount);
    await user.save();

    res.status(200).json({ 
      message: 'Withdrawal successful',
      balances: user.balances 
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Get currency rates (mock)
router.get('/rates', (req, res) => {
  const rates = {
    BTC: {
      USD: 43250.50,
      INR: 3598750.00,
      EUR: 39800.25
    },
    ETH: {
      USD: 2280.75,
      INR: 189900.00,
      EUR: 2100.50
    },
    USDT: {
      USD: 1.00,
      INR: 83.25,
      EUR: 0.92
    },
    INR: {
      USD: 0.012,
      BTC: 0.000000278,
      ETH: 0.00000527,
      USDT: 0.012
    }
  };

  res.status(200).json(rates);
});

export default router;
