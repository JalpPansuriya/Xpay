import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  balances: {
    BTC: {
      type: Number,
      default: 0
    },
    ETH: {
      type: Number,
      default: 0
    },
    USDT: {
      type: Number,
      default: 0
    },
    INR: {
      type: Number,
      default: 0
    }
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  avatar: {
    type: String,
    default: 'https://ui-avatars.com/api/?background=6366f1&color=fff'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('User', userSchema);
