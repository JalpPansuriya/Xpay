# 🚀 XPay - Mock Crypto Exchange & Payment Platform

A professional full-stack crypto payment platform inspired by RedotPay, Binance Pay, and Coinbase. Built with React, Node.js, and MongoDB with a beautiful dark-themed UI.

![XPay Banner](https://img.shields.io/badge/XPay-Crypto_Payment_Platform-6366f1?style=for-the-badge)

## ✨ Features

### 💰 Wallet System
- Multi-currency support (BTC, ETH, USDT, INR)
- Real-time balance tracking
- Deposit & Withdraw functionality
- Mock blockchain transactions

### 💸 Transactions
- Instant send/receive crypto
- Transaction history with filters
- Auto-confirm mechanism (5 seconds)
- Status tracking (Pending/Confirmed/Failed)

### 💳 Card Management
- Virtual & Physical crypto debit cards
- Freeze/Unfreeze cards
- Spending limits & tracking
- Beautiful card designs

### 📊 Dashboard & Analytics
- Portfolio overview
- Transaction charts (Recharts)
- Monthly activity graphs
- Quick actions & stats

### 🔐 Security
- JWT-based authentication
- Secure password hashing (bcrypt)
- Protected API routes
- Session management

### 🎨 Modern UI/UX
- Dark theme with gradient accents
- Glass morphism effects
- Smooth animations & transitions
- Fully responsive design
- Toast notifications

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Vite
- Tailwind CSS
- React Router DOM
- Recharts (Analytics)
- React Hot Toast
- Lucide Icons
- QRCode.react

**Backend:**
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs
- CORS

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)

### Quick Start

1. **Clone the repository**
\`\`\`bash
cd "d:/BMC Project/xpay"
\`\`\`

2. **Install Backend Dependencies**
\`\`\`bash
cd backend
npm install
\`\`\`

3. **Install Frontend Dependencies**
\`\`\`bash
cd ../frontend
npm install
\`\`\`

4. **Setup Environment Variables**

Backend \`.env\` is already configured with:
\`\`\`
PORT=5000
MONGODB_URI=mongodb://localhost:27017/xpay
JWT_SECRET=xpay_super_secret_key_2025_crypto_payment_platform
\`\`\`

5. **Seed Database with Demo Data**
\`\`\`bash
cd backend
npm run seed
\`\`\`

This creates demo users:
- **Demo User:** demo@xpay.com / demo123
- **Admin User:** admin@xpay.com / demo123
- **Test User:** john@example.com / demo123

6. **Run Backend Server**
\`\`\`bash
npm run dev
# Server runs on http://localhost:5000
\`\`\`

7. **Run Frontend (in new terminal)**
\`\`\`bash
cd ../frontend
npm run dev
# Frontend runs on http://localhost:3000
\`\`\`

## 🚀 Usage

### Development Mode
Run both servers concurrently:

**Terminal 1 (Backend):**
\`\`\`bash
cd backend
npm run dev
\`\`\`

**Terminal 2 (Frontend):**
\`\`\`bash
cd frontend
npm run dev
\`\`\`

Then open http://localhost:3000

### Demo Account
Login with:
- Email: **demo@xpay.com**
- Password: **demo123**

## 📁 Project Structure

\`\`\`
xpay/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema
│   │   ├── Transaction.js   # Transaction schema
│   │   └── Card.js          # Card schema
│   ├── routes/
│   │   ├── auth.js          # Auth endpoints
│   │   ├── wallet.js        # Wallet management
│   │   ├── transactions.js  # Transaction handling
│   │   ├── cards.js         # Card management
│   │   └── admin.js         # Admin panel
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   ├── server.js            # Express server
│   ├── seed.js              # Database seeder
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js       # Axios API client
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── DashboardLayout.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Wallet.jsx
│   │   │   ├── Send.jsx
│   │   │   ├── Receive.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── Cards.jsx
│   │   │   └── Settings.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
\`\`\`

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Wallet
- `GET /api/wallet/balance` - Get balances
- `POST /api/wallet/deposit` - Deposit funds
- `POST /api/wallet/withdraw` - Withdraw funds
- `GET /api/wallet/rates` - Get currency rates

### Transactions
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/:id` - Get transaction by ID
- `POST /api/transactions/send` - Send crypto
- `POST /api/transactions/deposit` - Deposit transaction
- `POST /api/transactions/withdraw` - Withdraw transaction
- `GET /api/transactions/stats/dashboard` - Get dashboard stats

### Cards
- `GET /api/cards` - Get all cards
- `POST /api/cards` - Create new card
- `PATCH /api/cards/:id/freeze` - Freeze/Unfreeze card
- `DELETE /api/cards/:id` - Delete card

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/admin/transactions` - Get all transactions (admin only)
- `GET /api/admin/stats` - Get platform stats (admin only)

## 🎨 UI Features

### Design System
- **Colors:** Primary (Indigo/Purple), Gradients, Dark theme
- **Components:** Glass morphism, Cards, Buttons, Inputs
- **Typography:** Clean, modern fonts
- **Icons:** Lucide React icons
- **Animations:** Smooth transitions, hover effects

### Pages
1. **Landing Page** - Hero, Features, CTA
2. **Login/Register** - Clean auth forms
3. **Dashboard** - Overview, charts, quick actions
4. **Wallet** - Multi-currency balances
5. **Send/Receive** - Transfer funds, QR codes
6. **Transactions** - Filterable history table
7. **Cards** - Crypto debit card management
8. **Settings** - Profile, security, notifications

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Protected routes
- HTTP-only considerations
- Input validation
- Error handling

## 🌐 Deployment

### Frontend (Vercel)
\`\`\`bash
cd frontend
npm run build
vercel deploy
\`\`\`

### Backend (Render)
1. Push code to GitHub
2. Connect Render to repository
3. Set environment variables
4. Deploy

## 📝 Future Enhancements

- [ ] Real blockchain integration
- [ ] Multi-language support
- [ ] Push notifications
- [ ] Advanced charts & analytics
- [ ] P2P trading
- [ ] Staking features
- [ ] NFT marketplace
- [ ] Mobile app (React Native)

## 🤝 Contributing

This is a demo project. Feel free to fork and enhance!

## 📄 License

MIT License - feel free to use for learning or personal projects

## 👨‍💻 Author

Built with ❤️ for learning purposes

## 🙏 Acknowledgments

Inspired by:
- RedotPay
- Binance Pay
- Coinbase

---

**⚠️ Disclaimer:** This is a mock platform for educational purposes. No real cryptocurrency transactions are processed. All blockchain interactions are simulated.
