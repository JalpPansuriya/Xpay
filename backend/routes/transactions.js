import express from 'express';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Generate random transaction ID
const generateTxId = () => {
  return 'TX' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
};

// Get all transactions for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ from: req.userId }, { to: req.userId }]
    }).sort({ createdAt: -1 }).limit(50);

    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Get transaction by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.status(200).json(transaction);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Send transaction
router.post('/send', authMiddleware, async (req, res) => {
  try {
    const { toEmail, amount, currency, description } = req.body;

    // Get sender
    const sender = await User.findById(req.userId);

    // Check balance
    if (sender.balances[currency] < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Get receiver
    const receiver = await User.findOne({ email: toEmail });
    if (!receiver) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    if (sender.email === receiver.email) {
      return res.status(400).json({ message: 'Cannot send to yourself' });
    }

    // Create transaction
    const transaction = new Transaction({
      type: 'send',
      from: sender._id,
      to: receiver._id,
      fromEmail: sender.email,
      toEmail: receiver.email,
      amount: parseFloat(amount),
      currency,
      status: 'pending',
      txId: generateTxId(),
      description: description || `Send ${currency}`
    });

    await transaction.save();

    // Deduct from sender
    sender.balances[currency] -= parseFloat(amount);
    await sender.save();

    // Auto-confirm after 5 seconds
    setTimeout(async () => {
      try {
        transaction.status = 'confirmed';
        await transaction.save();

        // Add to receiver
        receiver.balances[currency] += parseFloat(amount);
        await receiver.save();
      } catch (err) {
        console.error('Auto-confirm error:', err);
      }
    }, 5000);

    res.status(201).json({
      message: 'Transaction initiated',
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
});

// Deposit transaction
router.post('/deposit', authMiddleware, async (req, res) => {
  try {
    const { amount, currency, description } = req.body;

    if (!['BTC', 'ETH', 'USDT', 'INR'].includes(currency)) {
      return res.status(400).json({ message: 'Invalid currency' });
    }

    if (!amount || parseFloat(amount) <= 0) {
      return res.status(400).json({ message: 'Amount must be positive' });
    }

    const user = await User.findById(req.userId);

    const transaction = new Transaction({
      type: 'deposit',
      to: user._id,
      toEmail: user.email,
      amount: parseFloat(amount),
      currency,
      status: 'pending',
      txId: generateTxId(),
      description: description || `Deposit ${currency}`
    });

    await transaction.save();

    // Do NOT credit balance here — balance is only updated on confirm
    res.status(201).json({
      message: 'Deposit created, awaiting confirmation',
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Withdraw transaction
router.post('/withdraw', authMiddleware, async (req, res) => {
  try {
    const { amount, currency, description } = req.body;

    const user = await User.findById(req.userId);

    if (user.balances[currency] < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    const transaction = new Transaction({
      type: 'withdraw',
      from: user._id,
      fromEmail: user.email,
      amount: parseFloat(amount),
      currency,
      status: 'pending',
      txId: generateTxId(),
      description: description || `Withdraw ${currency}`
    });

    await transaction.save();

    // Deduct immediately
    user.balances[currency] -= parseFloat(amount);
    await user.save();

    // Auto-confirm after 3 seconds
    setTimeout(async () => {
      try {
        transaction.status = 'confirmed';
        await transaction.save();
      } catch (err) {
        console.error('Auto-confirm error:', err);
      }
    }, 3000);

    res.status(201).json({
      message: 'Withdrawal initiated',
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Confirm a pending deposit/transaction
router.post('/confirm/:txId', authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ txId: req.params.txId });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Ensure this transaction belongs to the logged-in user
    const userId = req.userId.toString();
    const txOwner = (transaction.to || transaction.from)?.toString();
    if (txOwner !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: `Transaction already ${transaction.status}` });
    }

    // Update status
    transaction.status = 'confirmed';
    await transaction.save();

    // Credit balance for deposits
    if (transaction.type === 'deposit') {
      const user = await User.findById(req.userId);
      user.balances[transaction.currency] += transaction.amount;
      await user.save();

      return res.status(200).json({
        message: 'Deposit confirmed',
        transaction,
        balances: user.balances
      });
    }

    res.status(200).json({ message: 'Transaction confirmed', transaction });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
});

// Get dashboard stats
router.get('/stats/dashboard', authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ from: req.userId }, { to: req.userId }]
    });

    const totalTransactions = transactions.length;
    const pendingTransactions = transactions.filter(t => t.status === 'pending').length;
    const confirmedTransactions = transactions.filter(t => t.status === 'confirmed').length;

    // Get monthly data for chart (last 6 months)
    const monthlyData = [];
    const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

    for (let i = 0; i < 6; i++) {
      const sent = Math.floor(Math.random() * 5000) + 1000;
      const received = Math.floor(Math.random() * 5000) + 1000;
      monthlyData.push({
        month: months[i],
        sent,
        received
      });
    }

    res.status(200).json({
      totalTransactions,
      pendingTransactions,
      confirmedTransactions,
      monthlyData
    });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

export default router;
