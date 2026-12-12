# SolScout Setup Guide

Complete step-by-step guide to get your Solana memecoin sniper bot up and running.

## Prerequisites

Before you begin, ensure you have:

- **Node.js** version 18.0.0 or higher ([Download](https://nodejs.org/))
- **pnpm** package manager (recommended) or npm
- **Git** for version control
- **Code editor** (VS Code recommended)

Check your Node.js version:
```bash
node --version  # Should be v18.0.0 or higher
```

Install pnpm globally (if not installed):
```bash
npm install -g pnpm
```

## 🚀 Initial Setup

### 1. Clone or Navigate to Project

```bash
# If cloning from repository
git clone https://github.com/yourusername/solana-sniper-bot.git
cd solana-sniper-bot

# Or navigate to your project directory
cd /path/to/solana-sniper-bot
```

### 2. Install Dependencies

Install all dependencies for both backend and frontend:

```bash
# Install workspace dependencies
pnpm install

# This will install dependencies for:
# - Root workspace
# - Backend package
# - Frontend package
```

If you don't have pnpm, use npm:
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 3. Configure Environment Variables

#### Backend Configuration

Create `.env` file in the `backend/` directory:

```bash
cd backend
cp ../.env.example .env
```

Edit `backend/.env` with your preferred settings:

```env
# ========================================
# TRADING MODE
# ========================================
# IMPORTANT: Always start with 'paper' mode!
TRADING_MODE=paper

# ========================================
# PAPER TRADING SETTINGS
# ========================================
PAPER_STARTING_BALANCE=1.0
PAPER_SIMULATE_FEES=true
PAPER_SIMULATE_SLIPPAGE=true

# ========================================
# SCANNER SETTINGS
# ========================================
SCAN_INTERVAL=3000
DATA_SOURCE=dexscreener

# ========================================
# FILTER SETTINGS (Market Cap in USD)
# ========================================
MIN_MARKET_CAP=10000
MAX_MARKET_CAP=500000
MIN_LIQUIDITY=5000
MAX_TOKEN_AGE=60

# Volume filters (in USD)
MIN_VOLUME_5M=1000
MIN_VOLUME_1H=5000
MIN_VOLUME_24H=50000

# Price change filters (percentage)
MIN_PRICE_CHANGE_5M=10
MIN_PRICE_CHANGE_1H=0
MIN_PRICE_CHANGE_24H=-50

# Safety filters
MIN_HOLDERS=50
MAX_TOP10_HOLDINGS_PERCENT=50
MIN_BUY_PRESSURE=2.0

# ========================================
# RISK MANAGEMENT
# ========================================
MAX_POSITION_SIZE=0.1
MIN_POSITION_SIZE=0.01
DEFAULT_POSITION_SIZE=0.05
MAX_OPEN_POSITIONS=5
MAX_DAILY_LOSS=0.5
STOP_LOSS_PERCENT=20
TAKE_PROFIT_PERCENT=50
MAX_SLIPPAGE=5

# ========================================
# FEES (for simulation)
# ========================================
NETWORK_FEE=0.000005
SWAP_FEE_PERCENT=0.4

# ========================================
# SERVER SETTINGS
# ========================================
API_PORT=3001
API_HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000

# ========================================
# LOGGING
# ========================================
LOG_LEVEL=info
LOG_FILE=./logs/solscout.log
LOG_TO_CONSOLE=true
```

#### Frontend Configuration

Create `.env.local` file in the `frontend/` directory:

```bash
cd ../frontend
touch .env.local
```

Edit `frontend/.env.local`:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3001

# WebSocket URL
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### 4. Create Required Directories

```bash
# From project root
mkdir -p backend/logs
mkdir -p backend/data
```

## 🎯 Running the Application

### Option 1: Run Backend and Frontend Separately (Recommended for Development)

#### Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

You should see:
```
[INFO] Server started on http://0.0.0.0:3001
[INFO] WebSocket server listening
[INFO] Trading mode: PAPER
[INFO] Starting balance: 1.0 SOL
[INFO] Scanner initialized: DEX Screener
```

#### Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

You should see:
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- Ready in 2.5s
```

### Option 2: Run with pnpm workspaces

Add these scripts to your root `package.json`:

```json
{
  "scripts": {
    "dev:backend": "pnpm --filter backend dev",
    "dev:frontend": "pnpm --filter frontend dev",
    "dev": "concurrently \"pnpm dev:backend\" \"pnpm dev:frontend\""
  }
}
```

Then run:
```bash
pnpm dev
```

## ✅ Verification

### 1. Check Backend Health

Open browser or use curl:
```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "mode": "paper",
  "scanner": "running"
}
```

### 2. Check Frontend

Open browser: `http://localhost:3000`

You should see:
- Dashboard header with "Paper Trading" badge
- Wallet card showing 1.0 SOL balance
- Empty scanner panel
- Empty trading panel

### 3. Test Scanner

In the dashboard:
1. Click "Scan Now" button
2. Wait 2-3 seconds
3. Should see scan results appear (or "No matching tokens" if filters are strict)

### 4. Check Logs

Backend logs should show:
```bash
tail -f backend/logs/solscout.log
```

## 🧪 Testing Paper Trading

### Manual Buy Test

Use the API directly:

```bash
curl -X POST http://localhost:3001/api/trade/buy \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "TEST123...ABC",
    "amount": 0.05,
    "strategyName": "Manual Test"
  }'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "tradeId": "trade_xxx",
    "tokenAddress": "TEST123...ABC",
    "type": "buy",
    "entryAmount": 0.05,
    "entryPrice": 0.00000123,
    "fees": 0.000205,
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### Check Open Trades

```bash
curl http://localhost:3001/api/trades/open
```

### Check Wallet Balance

```bash
curl http://localhost:3001/api/wallet
```

Should show reduced balance after fees.

## 🔧 Troubleshooting

### Backend won't start

**Problem**: Port 3001 already in use
```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solution**:
```bash
# Find process using port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>

# Or use a different port in backend/.env
API_PORT=3002
```

### Frontend can't connect to backend

**Problem**: CORS errors in browser console
```
Access to XMLHttpRequest at 'http://localhost:3001' blocked by CORS
```

**Solution**:
1. Check `CORS_ORIGIN` in `backend/.env` matches frontend URL
2. Restart backend after changing `.env`

### No scan results

**Problem**: Scanner returns empty results

**Solutions**:
1. **Filters too strict**: Lower thresholds in `backend/.env`
   ```env
   MIN_MARKET_CAP=1000      # Lower from 10000
   MIN_LIQUIDITY=500        # Lower from 5000
   MIN_VOLUME_5M=100        # Lower from 1000
   ```

2. **DEX Screener rate limit**: Increase `SCAN_INTERVAL`
   ```env
   SCAN_INTERVAL=5000       # 5 seconds instead of 3
   ```

3. **Check logs**: Look for errors in `backend/logs/solscout.log`

### Database errors

**Problem**: SQLite errors on startup

**Solution**:
```bash
# Remove existing database
rm backend/data/trades.db

# Restart backend (will recreate database)
cd backend
npm run dev
```

### TypeScript errors

**Problem**: Type errors during development

**Solution**:
```bash
# Backend
cd backend
npm run typecheck

# Frontend
cd frontend
npm run typecheck
```

### Dependencies issues

**Problem**: Module not found errors

**Solution**:
```bash
# Clean install
rm -rf node_modules backend/node_modules frontend/node_modules
rm -rf backend/dist frontend/.next
pnpm install

# Or with npm
npm install
```

## 📊 Understanding Paper Trading

### How It Works

1. **Starting Balance**: 1.0 SOL (simulated)
2. **Fees Applied**:
   - Network fee: 0.000005 SOL per transaction
   - Swap fee: 0.4% of trade amount
3. **Slippage**: Calculated based on liquidity and position size
4. **P&L Tracking**: Automatic calculation on trade close

### Example Trade Flow

```
1. Scanner finds token: MEME/SOL
   - Market Cap: $50k
   - Liquidity: $10k
   - 5m change: +25%
   - Safety Score: 85/100

2. Manual buy (or auto-buy if enabled):
   POST /api/trade/buy
   {
     "tokenAddress": "MEME123...",
     "amount": 0.05
   }

3. Backend simulates trade:
   - Entry: 0.05 SOL @ $0.00000123
   - Network fee: 0.000005 SOL
   - Swap fee: 0.0002 SOL (0.4%)
   - Total cost: 0.050205 SOL
   - Tokens received: ~40,650
   - Balance: 0.949795 SOL

4. Price monitoring:
   - Stop loss: -20% → auto-sell
   - Take profit: +50% → auto-sell

5. Manual or automatic sell:
   POST /api/trade/sell
   {
     "tradeId": "trade_xxx",
     "currentPrice": 0.00000185
   }

6. Exit calculation:
   - Sell 40,650 tokens @ $0.00000185
   - Received: 0.0752 SOL
   - Fees: 0.000305 SOL
   - Net: 0.074895 SOL
   - P&L: +0.0247 SOL (+49.2%)
```

## 🎓 Next Steps

1. **Customize Filters**: Adjust filter settings in `backend/.env`
2. **Monitor Performance**: Watch trades in dashboard for 1-2 weeks
3. **Analyze Results**: Check win rate, profit factor, drawdowns
4. **Optimize Strategy**: Refine filters based on paper trading results
5. **Document Learnings**: Keep notes on what works and what doesn't

## ⚠️ Before Live Trading

**DO NOT switch to live mode until**:

- [ ] Completed minimum 1 week of paper trading
- [ ] Win rate > 50%
- [ ] Profit factor > 1.5
- [ ] Understand all risk parameters
- [ ] Have emergency stop mechanism
- [ ] Start with minimal position sizes (0.01 SOL)
- [ ] Monitor trades actively

## 📚 Additional Resources

- **DEX Screener API**: https://docs.dexscreener.com/
- **Solana Docs**: https://docs.solana.com/
- **Jupiter Aggregator**: https://docs.jup.ag/
- **Backend API Docs**: See `backend/README.md`
- **Frontend Docs**: See `frontend/README.md`

## 🆘 Getting Help

If you encounter issues:

1. Check logs: `backend/logs/solscout.log`
2. Review this guide's troubleshooting section
3. Check GitHub issues
4. Create a new issue with:
   - Error message
   - Relevant logs
   - Steps to reproduce

---

**Happy (safe) trading! 🚀**

Remember: Paper trading first, always!
