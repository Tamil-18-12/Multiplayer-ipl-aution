<div align="center">

# 🏏 IPL Auction Simulator & Multiplayer Arena

**An immersive, real-time multiplayer IPL auction game powered by WebSockets and AI-driven bidding algorithms.**

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.7.5-black.svg?style=for-the-badge&logo=socket.io)](https://socket.io/)
[![Express](https://img.shields.io/badge/Express-4.18.2-blue.svg?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208.0-green.svg?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![AI Powered](https://img.shields.io/badge/AI-Gemini%20%7C%20OpenAI%20%7C%20Cerebras-orange.svg?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

[Features](#-key-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Environment Variables](#-environment-variables) • [Game Modes](#-game-modes) • [Architecture](#-project-structure)

</div>

---

## 🌟 Key Features

### ⚡ Real-Time Multiplayer Auctions
- **Live WebSocket Bidding**: Ultra-low latency bidding wars using Socket.io.
- **Dynamic Purse & Roster Validation**: Automated checks for purse budget, overseas player caps, and squad size constraints.
- **Interactive Hammer & Countdown**: Immersive auctioneer timers with audible gavel strikes and bid escalation.

### 🧠 Intelligent AI Bidders & Auctioneer
- **Multi-LLM Integration**: Integrated with **Google Gemini**, **OpenAI**, and **Cerebras** SDKs for smart bid commentary and rival bot bids.
- **Adaptive AI Strategy**: AI opponents evaluate team composition gaps, purse limits, player stats, and bidding patterns before raising bids.

### 🎮 Multiple Game Modes
- **Classic IPL Mega Auction**: Standard auction dynamics with marquee sets, fast-track bidding, and accelerator rounds.
- **Blind Auction Mode**: Sealed-bid mechanics where secrecy and risk calculation decide the winner.
- **Tournament & Match Simulator**: Put your newly bought squad to the test with an advanced ball-by-ball physics & pitch-aware simulation engine.

### 📊 Deep Analytics & Team Comparison
- **Live Squad Scorecards**: Real-time stats visualization of batting/bowling depth, player ratings, and purse health.
- **Head-to-Head Comparisons**: Radar charts and squad balance metrics across all franchise owners.
- **Trade Center**: Inter-team trade negotiation room with contract validation.

### 🎙️ Audio, Voice & Modern UX
- **Live Audio Announcements & Sound Effects**: Realistic auctioneer cues, hammer sounds, and tension-building music.
- **PWA Ready**: Progressive Web App capabilities with offline fallback and installable home screen experience.
- **Responsive Dark Cyberpunk / Stadium Theme**: Polished glassmorphism UI with fluid animations and responsive mobile layouts.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Node.js, Express.js, Socket.io |
| **Database & Auth** | MongoDB (Mongoose), JWT, Bcrypt |
| **AI & LLM Services** | Google GenAI SDK (Gemini), OpenAI API, Cerebras SDK |
| **Frontend** | Vanilla JavaScript (ES6+), HTML5, Modern CSS Glassmorphism |
| **Testing & Tooling** | Jest, Supertest, ESLint, TypeScript Type-checking |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) `>= 18.0.0`
- [MongoDB](https://www.mongodb.com/) (Local or MongoDB Atlas cluster)
- [Git](https://git-scm.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/Tamil-18-12/Multiplayer-ipl-aution.git
cd Multiplayer-ipl-aution
```

### 2. Install Dependencies
```bash
# If running from all/ directory
cd all
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in your root / `all` directory:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/ipl-auction
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
CEREBRAS_API_KEY=your_cerebras_api_key
```

### 4. Run the Application

#### Development Mode (with hot-reload):
```bash
npm run dev
```

#### Production Mode:
```bash
npm start
```

Visit **`http://localhost:3000`** in your browser to start the auction room!

---

## 🧪 Testing

Run comprehensive test suites for unit logic and integration tests:

```bash
# Run all tests with coverage report
npm test

# Run unit tests only
npm run test:unit

# Run integration tests
npm run test:integration
```

---

## 📁 Project Structure

```
Multiplayer-ipl-auction/
├── all/
│   ├── routes/              # Express API route controllers (Auth, Teams, Users)
│   ├── models/              # Mongoose DB Schemas
│   ├── styles/              # Global CSS & theme stylesheets
│   ├── tests/               # Unit & integration test suites
│   ├── ai.js                # Core AI bidder & commentary logic
│   ├── server.js            # Express server & Socket.io event coordinator
│   ├── script.js            # Client-side auction lifecycle controller
│   ├── player-database.js   # IPL player stats, base prices & categories
│   ├── matchSimulation.js   # Pitch-conditioned match simulator
│   ├── trade-system.js      # Inter-team player trading engine
│   ├── pwa-manager.js       # PWA registration & service worker handlers
│   └── package.json         # Project manifests and dependencies
├── .gitignore               # Git ignore rules
└── README.md                # Documentation
```

---

## 🔒 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | Optional | Server port (Default: `3000`) |
| `MONGODB_URI` | **Yes** | MongoDB connection URI string |
| `JWT_SECRET` | **Yes** | Secret used to sign user auth tokens |
| `GEMINI_API_KEY` | Optional | Google Gemini API Key for AI commentary |
| `OPENAI_API_KEY` | Optional | OpenAI API Key for fallback AI generation |
| `CEREBRAS_API_KEY`| Optional | Cerebras Ultra-Fast LLM API Key |

---

## 🤝 Contributing

Contributions make the open-source community thrive! Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
  <sub>Built with ❤️ for Cricket & IPL fans worldwide.</sub>
</div>
