# ⚡ Quick Start - SolScout

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Terminal/command line access

## 🚀 Fast Setup

```bash
# 1. Navigate to project
cd solana-sniper-bot

# 2. Install dependencies (choose one)
pnpm install          # Recommended
# or
npm install

# 3. Configure backend
cd backend
cp ../.env.example .env
# Edit .env if needed (defaults are fine for paper trading)

# 4. Configure frontend
cd ../frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
echo "NEXT_PUBLIC_WS_URL=ws://localhost:3001" >> .env.local

# 5. Create directories
cd ..
mkdir -p backend/logs backend/data
```

## 🏃 Run the Bot

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Wait for: `Server started on http://0.0.0.0:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Wait for: `Ready in X seconds`

## 🎯 Access Dashboard

Open browser: **http://localhost:3000**

## ✅ Quick Test

1. Click **"Scan Now"** button in dashboard
2. Wait 2-3 seconds for results
3. Check wallet shows 1.0 SOL balance
4. Scanner should show matching tokens (or "No matches" if filters are strict)

## 🧪 Test a Paper Trade (Optional)

```bash
curl -X POST http://localhost:3001/api/trade/buy \
  -H "Content-Type: application/json" \
  -d '{"tokenAddress":"TEST123","amount":0.05}'
```

Check wallet balance - should decrease by ~0.05 SOL + fees.

## 📊 What You Should See

- ✅ Paper Trading badge in header
- ✅ Wallet: 1.0 SOL balance
- ✅ Performance: 0 trades initially
- ✅ Scanner: Running (auto-refresh every 3s)
- ✅ Positions: Empty (until you make trades)

## 🔧 Problems?

**Backend won't start?**
- Port 3001 in use: Change `API_PORT=3002` in `backend/.env`

**No scan results?**
- Filters too strict: Lower values in `backend/.env`
  ```env
  MIN_MARKET_CAP=1000
  MIN_LIQUIDITY=500
  ```

**Can't connect?**
- Check both terminals are running
- Verify URLs in `frontend/.env.local`

## 📖 Full Documentation

For detailed setup and configuration:
- **Complete Setup**: See `SETUP.md`
- **Backend Details**: See `backend/README.md`
- **Frontend Details**: See `frontend/README.md`

## ⚠️ Important

This is **PAPER TRADING** mode:
- No real funds at risk
- Simulated trades only
- Perfect for learning and testing

**Never switch to live mode without thorough testing!**

---

That's it! You're ready to start paper trading. 🎉

**Happy testing!** 🚀
