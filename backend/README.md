# Backend - Solana Sniper Bot

Backend API and trading engine for the Solana memecoin scanner and sniper bot.

## Architecture

```
backend/
├── src/
│   ├── index.ts              # Express server & WebSocket
│   ├── config/
│   │   └── default.ts        # Configuration management
│   ├── types/
│   │   └── index.ts          # TypeScript type definitions
│   ├── scanners/
│   │   └── dexscreener.ts    # DEX Screener API integration
│   ├── filters/
│   │   └── engine.ts         # Token filtering logic
│   ├── trader/
│   │   └── paper.ts          # Paper trading simulator
│   ├── database/
│   │   └── trades.ts         # SQLite trade history
│   └── utils/
│       └── logger.ts         # Winston logging
```

## Features

### ✅ Implemented
- **Paper Trading**: Realistic simulation with fees, slippage, and PnL tracking
- **DEX Screener Integration**: Real-time token scanning
- **Filter Engine**: Multi-criteria token filtering with safety scoring
- **Trade Management**: Stop loss, take profit, position sizing
- **REST API**: Full CRUD operations for trading and analytics
- **WebSocket**: Real-time scan results and trade updates
- **Database**: SQLite for trade history and performance metrics
- **Logging**: Structured logging with Winston

### 🚧 Coming Soon
- Live trading with Solana wallet integration
- Jupiter swap execution
- Advanced safety checks (mint/freeze authority, liquidity lock)
- Position monitoring and trailing stops
- Multi-filter strategies

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```env
# Trading Mode
TRADING_MODE=paper  # paper or live

# Paper Trading
PAPER_STARTING_BALANCE=1.0
PAPER_SIMULATE_FEES=true
PAPER_SIMULATE_SLIPPAGE=true

# Scanner
SCAN_INTERVAL=3000
DATA_SOURCE=dexscreener

# Risk Management
MAX_POSITION_SIZE=0.1
STOP_LOSS_PERCENT=20
TAKE_PROFIT_PERCENT=50
MAX_OPEN_POSITIONS=5

# Server
API_PORT=3001
API_HOST=0.0.0.0
```

## Development

```bash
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
npm run lint:fix
```

## API Endpoints

### Health Check
```
GET /api/health
```

### Configuration
```
GET /api/config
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

## WebSocket

Connect to `ws://localhost:3001` for real-time updates:

```javascript
const ws = new WebSocket('ws://localhost:3001');

ws.on('message', (data) => {
  const message = JSON.parse(data);
  console.log(message.type, message.data);
});
```

### Events
- `scan_result`: New tokens matching filters

## Paper Trading

The paper trader simulates realistic trading conditions:

- **Network Fees**: 0.000005 SOL per transaction
- **Swap Fees**: 0.4% of trade amount
- **Slippage**: Dynamic based on liquidity and position size
- **PnL Tracking**: Real-time profit/loss calculation
- **Risk Management**: Stop loss and take profit automation

## Filter Configuration

Default filter includes:

- Market cap: $10k - $500k
- Liquidity: Min $5k
- Token age: Max 60 minutes
- Volume (5m): Min $1k
- Buy pressure: Min 2.0 (buys/sells ratio)
- Price change (5m): Min +10%
- Safety: Require no mint authority, no freeze authority

## Database Schema

### trades
- Trade history with entry/exit prices
- PnL calculations
- Fee tracking
- Strategy attribution

### filters
- Saved filter configurations

### scan_results
- Historical scan data for analytics

## Logging

Logs are written to:
- Console (development)
- `./logs/solscout.log` (production)

Log levels: `error`, `warn`, `info`, `debug`

## Safety Notes

⚠️ **Paper trading mode is for testing only**

Before enabling live trading:
1. Test thoroughly with paper trading
2. Start with small position sizes
3. Set appropriate stop losses
4. Monitor trades closely
5. Never invest more than you can afford to lose

## License

MIT - See LICENSE file
