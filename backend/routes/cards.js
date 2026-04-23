import express from 'express';
import Card from '../models/Card.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Generate card number
const generateCardNumber = () => {
  return '4532' + Math.random().toString().slice(2, 14);
};

// Get all cards for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const cards = await Card.find({ userId: req.userId });
    res.status(200).json(cards);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Create new card
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { cardHolderName, type, currency } = req.body;
    
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 3);
    const expiryString = `${(expiry.getMonth() + 1).toString().padStart(2, '0')}/${expiry.getFullYear().toString().slice(2)}`;

    const card = new Card({
      userId: req.userId,
      cardNumber: generateCardNumber(),
      cardHolderName,
      expiry: expiryString,
      cvv: Math.floor(Math.random() * 900 + 100).toString(),
      type: type || 'Virtual',
      currency: currency || 'USDT',
      limit: 10000,
      spent: 0,
      status: 'active'
    });

    await card.save();
    res.status(201).json({ message: 'Card created successfully', card });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Freeze/Unfreeze card
router.patch('/:id/freeze', authMiddleware, async (req, res) => {
  try {
    const card = await Card.findOne({ _id: req.params.id, userId: req.userId });
    
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }

    card.status = card.status === 'active' ? 'frozen' : 'active';
    await card.save();

    res.status(200).json({ message: `Card ${card.status}`, card });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Delete card
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const card = await Card.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }

    res.status(200).json({ message: 'Card deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

export default router;
