import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Transaction from './models/Transaction.js';
import Card from './models/Card.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});
    await Card.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create demo users
    const hashedPassword = await bcrypt.hash('demo123', 12);
    
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@xpay.com',
      password: hashedPassword,
      balances: {
        BTC: 0.25,
        ETH: 3.5,
        USDT: 15000,
        INR: 50000
      },
      isAdmin: false
    });

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@xpay.com',
      password: hashedPassword,
      balances: {
        BTC: 1.0,
        ETH: 10.0,
        USDT: 50000,
        INR: 100000
      },
      isAdmin: true
    });

    const johnUser = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      balances: {
        BTC: 0.5,
        ETH: 5.0,
        USDT: 10000,
        INR: 25000
      }
    });

    console.log('👤 Created demo users');

    // Create sample transactions
    const transactions = [
      {
        type: 'receive',
        from: johnUser._id,
        to: demoUser._id,
        fromEmail: johnUser.email,
        toEmail: demoUser.email,
        amount: 0.05,
        currency: 'BTC',
        status: 'confirmed',
        txId: 'TX' + Date.now() + 'ABC123',
        description: 'Payment for services'
      },
      {
        type: 'send',
        from: demoUser._id,
        to: adminUser._id,
        fromEmail: demoUser.email,
        toEmail: adminUser.email,
        amount: 500,
        currency: 'USDT',
        status: 'confirmed',
        txId: 'TX' + Date.now() + 'DEF456',
        description: 'Subscription payment'
      },
      {
        type: 'deposit',
        to: demoUser._id,
        toEmail: demoUser.email,
        amount: 5000,
        currency: 'USDT',
        status: 'confirmed',
        txId: 'TX' + Date.now() + 'GHI789',
        description: 'Bank deposit'
      },
      {
        type: 'withdraw',
        from: demoUser._id,
        fromEmail: demoUser.email,
        amount: 0.1,
        currency: 'ETH',
        status: 'confirmed',
        txId: 'TX' + Date.now() + 'JKL012',
        description: 'External wallet transfer'
      }
    ];

    await Transaction.insertMany(transactions);
    console.log('💳 Created sample transactions');

    // Create sample cards
    const cards = [
      {
        userId: demoUser._id,
        cardNumber: '4532123456789012',
        cardHolderName: 'DEMO USER',
        expiry: '12/27',
        cvv: '123',
        type: 'Virtual',
        currency: 'USDT',
        limit: 10000,
        spent: 2500,
        status: 'active'
      },
      {
        userId: demoUser._id,
        cardNumber: '4532987654321098',
        cardHolderName: 'DEMO USER',
        expiry: '06/28',
        cvv: '456',
        type: 'Physical',
        currency: 'USDT',
        limit: 20000,
        spent: 5000,
        status: 'active'
      }
    ];

    await Card.insertMany(cards);
    console.log('💳 Created sample cards');

    console.log('\n✅ Seed data created successfully!');
    console.log('\n📧 Demo Users:');
    console.log('   Email: demo@xpay.com | Password: demo123');
    console.log('   Email: admin@xpay.com | Password: demo123 (Admin)');
    console.log('   Email: john@example.com | Password: demo123\n');

    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();
