# SolScout - Solana Memecoin Sniper Bot 🎯

A comprehensive Solana memecoin scanner, filter engine, and trading bot with paper trading capabilities. Built for safety-first testing before deploying real funds.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)

## 🌟 Features

### ✅ Implemented (Paper Trading Phase)

- **📊 Real-time Scanner**: Monitors DEX Screener for new Solana tokens every 3 seconds
- **🔍 Multi-Criteria Filtering**: Market cap, liquidity, volume, price changes, holder distribution
- **💰 Paper Trading**: Realistic simulation with accurate fees (network + swap) and slippage
- **📈 Performance Tracking**: Win rate, P&L, profit factor, trade history
- **🎯 Risk Management**: Stop loss, take profit, position sizing, daily loss limits
- **🌐 Web Dashboard**: Real-time updates via WebSocket, responsive design
- **💾 Trade Database**: SQLite for complete trade history and analytics
- **📝 Structured Logging**: Winston-based logging system

### 🚧 Coming Soon (Live Trading Phase)

- **🔗 Wallet Integration**: Phantom/Solflare wallet connection
- **⚡ Jupiter Swaps**: Automated trade execution via Jupiter aggregator
- **🔒 Safety Checks**: Mint/freeze authority verification, liquidity lock detection
- **📊 Advanced Analytics**: Sharpe ratio, drawdown, strategy backtesting
- **🤖 Auto-Trading**: Automatic execution when tokens match filters
- **🔔 Notifications**: Telegram/Discord alerts for trades and opportunities

## 🏗️ Architecture

```
solana-sniper-bot/
├── backend/              # Node.js/TypeScript backend
│   ├── src/
│   │   ├── scanners/    # DEX Screener integration
│   │   ├── filters/     # Token filtering engine
│   │   ├── trader/      # Paper & live trading
│   │   ├── database/    # SQLite trade history
│   │   ├── utils/       # Logging & helpers
│   │   └── index.ts     # Express API + WebSocket
│   └── package.json
├── frontend/            # Next.js dashboard
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── hooks/       # WebSocket, queries
│   │   ├── services/    # API client
│   │   └── app/         # Next.js pages
│   └── package.json
├── shared/              # Shared TypeScript types
├── docs/                # Documentation
├── logs/                # Application logs
└── data/                # SQLite database
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/solana-sniper-bot.git
cd solana-sniper-bot
```

2. **Install dependencies**
```bash
# Using pnpm (recommended)
pnpm install

# Or using npm
npm install
```

3. **Configure environment**
```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your settings (see Configuration section)
```

4. **Start the backend**
```bash
cd backend
npm run dev
```

The API will be available at `http://localhost:3001`

5. **Start the frontend** (in a new terminal)
```bash
cd frontend
npm run dev
```

The dashboard will be available at `http://localhost:3000`

## ⚙️ Configuration

### Backend (.env)

```env
# Trading Mode
TRADING_MODE=paper              # paper or live (ALWAYS START WITH PAPER!)

# Paper Trading
PAPER_STARTING_BALANCE=1.0      # Starting SOL balance for simulation
PAPER_SIMULATE_FEES=true        # Simulate network + swap fees
PAPER_SIMULATE_SLIPPAGE=true    # Simulate price slippage

# Scanner
SCAN_INTERVAL=3000              # Scan interval in milliseconds
DATA_SOURCE=dexscreener         # dexscreener (more sources coming)
MIN_MARKET_CAP=10000            # Minimum market cap in USD
MAX_MARKET_CAP=1000000          # Maximum market cap in USD
MIN_LIQUIDITY=5000              # Minimum liquidity in USD
MAX_TOKEN_AGE=60                # Maximum token age in minutes

# Risk Management
MAX_POSITION_SIZE=0.1           # Maximum position size in SOL
MIN_POSITION_SIZE=0.01          # Minimum position size in SOL
DEFAULT_POSITION_SIZE=0.05      # Default position size in SOL
MAX_OPEN_POSITIONS=5            # Maximum concurrent positions
MAX_DAILY_LOSS=0.5              # Maximum daily loss in SOL
STOP_LOSS_PERCENT=20            # Stop loss percentage
TAKE_PROFIT_PERCENT=50          # Take profit percentage
MAX_SLIPPAGE=5                  # Maximum allowed slippage percentage

# Server
API_PORT=3001
API_HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=info                  # error, warn, info, debug
LOG_FILE=./logs/solscout.log
LOG_TO_CONSOLE=true
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

## 📊 Filter Configuration

The default filter looks for tokens with:

- **Market Cap**: $10k - $500k (sweet spot for memecoins)
- **Liquidity**: Minimum $5k (avoid low liquidity traps)
- **Age**: Less than 60 minutes old (catch them early)
- **Volume (5m)**: Minimum $1k (signs of activity)
- **Buy Pressure**: Min 2.0 (more buys than sells)
- **Price Change (5m)**: Minimum +10% (momentum indicator)
- **Safety**: No mint authority, no freeze authority

Customize filters via the backend filter engine (`backend/src/filters/engine.ts`)

## 💰 Paper Trading

**Paper trading is mandatory before live trading!**

### How It Works

1. **Realistic Simulation**: 
   - Network fee: 0.000005 SOL per transaction
   - Swap fee: 0.4% of trade amount
   - Dynamic slippage based on liquidity and position size

2. **Starting Balance**: 1.0 SOL (configurable)

3. **Trade Execution**:
   - Simulates buy/sell with real-time prices from DEX Screener
   - Applies fees and slippage
   - Tracks P&L automatically

4. **Risk Management**:
   - Automatic stop loss execution
   - Take profit targets
   - Position size limits
   - Daily loss limits

### Example Paper Trade

```bash
# Scanner finds token: MEME/SOL
Market Cap: $50k | Liquidity: $10k | 5m: +25%

# Bot executes buy
BUY: 0.05 SOL @ $0.00000123
Tokens: 4,065,040
Fees: 0.000205 SOL (network + swap)
Stop Loss: $0.00000098 (-20%)
Take Profit: $0.00000185 (+50%)

# Price reaches take profit
SELL: 4,065,040 tokens @ $0.00000185
Received: 0.0751 SOL
Fees: 0.000305 SOL
P&L: +0.0248 SOL (+49.6%)
```

### Viewing Results

- **Dashboard**: Real-time P&L, win rate, open positions
- **Database**: `data/trades.db` - complete trade history
- **Logs**: `logs/solscout.log` - detailed execution logs

## 📈 API Endpoints

### Health Check
```
GET /api/health
```

### Wallet
```
GET /api/wallet
```

### Trading
```
POST /api/trade/buy
Body: { tokenAddress, amount, strategyName? }

POST /api/trade/sell
Body: { tradeId, currentPrice, reason? }

GET /api/trades/open
```

### Scanner
```
GET /api/scan
GET /api/filters
```

## 🔌 WebSocket Events

Connect to `ws://localhost:3001` for real-time updates:

```javascript
// scan_result event
{
  "type": "scan_result",
  "data": [
    {
      "token": {
        "address": "...",
        "symbol": "MEME",
        "priceUsd": 0.00000123,
        "marketCapUsd": 50000,
        "liquidityUsd": 10000
      },
      "matchedFilters": ["Default"],
      "safetyScore": 85,
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## 🛠️ Development

### Backend

```bash
cd backend

# Development with auto-reload
npm run dev

# Build
npm run build

# Production
npm start

# Type checking
npm run typecheck

# Linting
npm run lint
```

### Frontend

```bash
cd frontend

# Development
npm run dev

# Build
npm run build

# Production
npm start
```

## 📦 Database Schema

### trades
- Complete trade history (entry, exit, fees, P&L)
- Queryable by status, mode, token, strategy

### filters
- Saved filter configurations

### scan_results
- Historical scan data for analytics

## 🔒 Safety & Risk Management

### Paper Trading First
✅ **ALWAYS test with paper trading before live trading**
- Validate strategy performance
- Understand fee impact
- Test risk management rules
- Build confidence without risk

### Risk Controls
- **Position Sizing**: Limit per-trade risk
- **Stop Loss**: Automatic loss protection
- **Daily Loss Limit**: Circuit breaker for bad days
- **Max Positions**: Prevent over-exposure
- **Slippage Protection**: Reject trades with excessive slippage

### Live Trading Checklist (Future)
Before switching to `TRADING_MODE=live`:

- [ ] Paper traded for minimum 1 week
- [ ] Win rate > 50%
- [ ] Profit factor > 1.5
- [ ] Understand all risks
- [ ] Start with minimal position sizes
- [ ] Have emergency stop mechanism
- [ ] Monitor trades actively

## ⚠️ Disclaimer

**This software is for educational purposes only.**

- Cryptocurrency trading carries significant risk
- You can lose all invested capital
- Past performance does not guarantee future results
- The authors are not liable for any financial losses
- Always do your own research (DYOR)
- Never invest more than you can afford to lose
- Memecoins are highly speculative and volatile

**USE AT YOUR OWN RISK**

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- DEX Screener for market data API
- Jupiter Protocol for swap aggregation
- Solana community for excellent tooling

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/solana-sniper-bot/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/solana-sniper-bot/discussions)

---

**Remember**: Start with paper trading, test thoroughly, and never risk more than you can afford to lose. Happy (safe) trading! 🚀
