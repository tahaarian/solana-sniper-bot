# SolScout Frontend

Next.js dashboard for the Solana memecoin scanner and paper trading bot.

## Features

- **Real-time Scanner**: WebSocket-powered live token updates with safety scoring
- **Paper Trading Dashboard**: Monitor simulated trades with realistic fees and slippage
- **Manual Trading**: Execute manual token purchases with validation
- **Performance Analytics**: 12+ trading metrics including Sharpe ratio and drawdown
- **Trade History**: Paginated closed trades with P&L tracking
- **Visual Charts**: Cumulative P&L line charts with area fills
- **Filter Configuration**: Dynamic filter settings without backend restart
- **Wallet Overview**: Track balance, holdings, and ROI
- **Responsive Design**: Mobile, tablet, and desktop support
- **Dark Mode**: System preference detection with toggle

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v3
- **State Management**: React Query (TanStack Query)
- **API Client**: Axios
- **WebSocket**: Native WebSocket with reconnection
- **Charts**: Custom SVG-based charts

## Installation

```bash
# From frontend directory
pnpm install

# Or from project root
pnpm install
```

## Configuration

Create `.env.local` in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

**Important**: Backend must be running for the dashboard to function.

## Development

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Type checking
pnpm typecheck

# Linting
pnpm lint
```

The app will be available at `http://localhost:3000`

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Main dashboard (3-column grid)
│   │   ├── layout.tsx         # Root layout with providers
│   │   └── providers.tsx      # React Query provider setup
│   ├── components/
│   │   ├── common/
│   │   │   └── DashboardHeader.tsx      # Mode & connection status
│   │   ├── Wallet/
│   │   │   └── WalletCard.tsx           # Balance & holdings
│   │   ├── Scanner/
│   │   │   └── ScannerPanel.tsx         # Real-time scanner
│   │   ├── Trading/
│   │   │   ├── TradingPanel.tsx         # Active positions
│   │   │   ├── ManualTradeForm.tsx      # Manual buy form
│   │   │   └── TradeHistory.tsx         # Closed trades table
│   │   ├── Analytics/
│   │   │   ├── PerformanceCard.tsx      # Trading metrics
│   │   │   └── PnLChart.tsx             # Cumulative P&L chart
│   │   └── Filters/
│   │       └── FilterSettings.tsx       # Filter configuration
│   ├── hooks/
│   │   └── useWebSocket.ts              # WebSocket connection
│   ├── services/
│   │   └── api.ts                       # Axios API client
│   └── styles/
│       └── globals.css                  # Tailwind base styles
├── tailwind.config.js
├── next.config.js
├── postcss.config.js
└── package.json
```

## Components

### Core Components

#### 1. DashboardHeader
- Trading mode indicator (Paper/Live with color badges)
- WebSocket connection status
- System health monitoring

#### 2. WalletCard
- SOL balance display
- Paper trading P&L and ROI
- Token holdings list with values
- Real-time balance updates

#### 3. ScannerPanel
- Real-time token scanner with WebSocket updates
- Auto-refresh toggle (default: enabled)
- Manual scan trigger
- Matched filters display per token
- Safety scores (0-100 scale)
- Token details (price, liquidity, volume, holders)

#### 4. TradingPanel
- Active positions list
- Entry prices and current prices
- Unrealized P&L (SOL and %)
- Stop loss and take profit levels
- Sell buttons with confirmation
- Empty state when no positions

#### 5. PerformanceCard
Comprehensive trading analytics with 12+ metrics:
- **Core Metrics**: Total trades, win rate, total P&L, profit factor
- **Averages**: Average win, average loss
- **Extremes**: Largest win, largest loss
- **Advanced**: Sharpe ratio, max drawdown, average hold time, win streaks
- **Recommendations**: Performance-based strategy suggestions

### New Components

#### 6. ManualTradeForm
Manual token purchase interface:
- Token address input with validation
- SOL amount selector (0.01-1.0 range)
- Quick preset buttons (0.01, 0.05, 0.1 SOL)
- Optional strategy name tagging
- Paper trading mode warning
- Buy confirmation dialog
- Real-time execution feedback
- Error handling with messages

#### 7. FilterSettings
Dynamic filter configuration UI:
- **Market Cap**: Min/max range in millions
- **Liquidity**: Minimum USD liquidity
- **Age**: Maximum token age in hours
- **Volume**: 5m, 1h, 24h minimum thresholds
- **Price Change**: 5m, 1h minimum percentage
- **Holders**: Minimum holder count
- **Concentration**: Max top 10 holdings percentage, max dev holdings
- **Buy Pressure**: Minimum buy pressure percentage
- **Safety Toggles**: Liquidity lock, no mint authority, no freeze authority
- Live updates (PUT /api/filters)
- Current settings display
- Edit mode with grid layout
- Save/cancel actions

#### 8. TradeHistory
Closed trades display:
- Paginated table (50 trades per page)
- Columns: Token, Entry Price, Exit Price, P&L (SOL), P&L (%), Exit Time
- Color-coded P&L (green ≥0, red <0)
- Dynamic price formatting (exponential for <0.000001, 6 decimals for <0.01, 4 decimals otherwise)
- Previous/Next pagination controls
- Trade count display
- Empty state messaging

#### 9. PnLChart
Visual cumulative P&L tracking:
- SVG-based line chart with responsive scaling
- Cumulative profit/loss over time
- Color-coded area fill (green for profit, red for loss)
- Zero-line reference (dashed)
- Y-axis labels (min, max, zero)
- Summary stats: Total P&L, trade count, date range
- First/last trade dates
- Empty state for no completed trades

## API Integration

### REST Endpoints

```typescript
// Configuration
GET /api/health              // Backend health check
GET /api/config              // System configuration

// Wallet
GET /api/wallet              // Balance and holdings

// Trading
GET /api/trades/open         // Active positions
GET /api/trades/closed?limit=50&offset=0  // Trade history
GET /api/analytics           // Performance metrics
POST /api/trade/buy          // Execute buy order
POST /api/trade/sell         // Close position

// Filters
GET /api/filters             // Current filter config
PUT /api/filters             // Update all filters

// Scanner
GET /api/scan                // Manual scan trigger
GET /api/token/:address      // Token price lookup
```

### API Service

Centralized Axios client in `src/services/api.ts`:

```typescript
import { api } from '@/services/api'

// Get wallet
const wallet = await api.getWallet()

// Buy token
const result = await api.buyToken({
  tokenAddress: 'ABC123...',
  amount: 0.1,
  strategyName: 'High Volume'
})

// Update filters
await api.updateFilters({
  minMarketCap: 100000,
  minLiquidity: 50000,
  requireLiquidityLock: true
})

// Get analytics
const analytics = await api.getAnalytics()

// Get closed trades
const history = await api.getClosedTrades(50, 0)
```

## WebSocket Events

Real-time updates via WebSocket connection:

```typescript
// Scan results
{
  type: 'scan_result',
  data: [{
    token: { address, symbol, name, price, ... },
    matchedFilters: ['Default', 'High Volume'],
    safetyScore: 85,
    timestamp: '2024-01-01T00:00:00.000Z'
  }]
}

// Trade updates
{
  type: 'trade_update',
  data: {
    tradeId: '123',
    status: 'closed',
    pnl: 0.025,
    exitPrice: 0.00012
  }
}

// Price updates
{
  type: 'price_update',
  data: {
    tokenAddress: 'ABC123...',
    price: 0.00015,
    timestamp: '2024-01-01T00:00:00.000Z'
  }
}
```

## Styling

### Tailwind CSS

Custom utility patterns:

```jsx
// Cards
<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">

// Buttons
<button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">

// Badges
<span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">

// Inputs
<input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
```

### Dark Mode

Automatically respects system preference. Toggle with Tailwind's `dark:` modifier:

```jsx
<div className="bg-white dark:bg-gray-800">
  <h1 className="text-gray-900 dark:text-white">Title</h1>
  <p className="text-gray-600 dark:text-gray-400">Description</p>
</div>
```

### Responsive Design

Mobile-first breakpoints:

```jsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  {/* Single column on mobile, 3 columns on desktop */}
</div>
```

## Dashboard Layout

3-column grid layout (responsive):

```
┌─────────────────────────────────────┐
│ DashboardHeader                     │
├──────────────────┬──────────────────┤
│ Scanner (2 cols) │ Wallet (1 col)   │
├──────────────────┤                  │
│ Trading          │ ManualTrade      │
├──────────────────┤                  │
│ TradeHistory     │ Performance      │
├──────────────────┴──────────────────┤
│ PnLChart (full width)               │
├─────────────────────────────────────┤
│ FilterSettings (full width)         │
└─────────────────────────────────────┘
```

**Mobile**: Collapses to single column stack.

## Features Summary

### Real-Time Features
- ✅ Live token scanning via WebSocket
- ✅ Real-time position tracking
- ✅ Auto-refresh for wallet and trades (10s interval)
- ✅ Connection status monitoring
- ✅ Price updates streaming

### Trading Features
- ✅ Manual token purchases with validation
- ✅ Automatic position management (SL/TP)
- ✅ Paper trading simulation mode
- ✅ Risk management controls
- ✅ Position size limits

### Analytics Features
- ✅ 12+ performance metrics (KPIs)
- ✅ Visual P&L charts with cumulative tracking
- ✅ Paginated trade history (50 per page)
- ✅ Win rate, profit factor, Sharpe ratio
- ✅ Performance-based recommendations
- ✅ Max drawdown and win streaks

### Configuration Features
- ✅ Dynamic filter updates without restart
- ✅ Market cap, liquidity, volume filters
- ✅ Safety checks (lock, authority)
- ✅ Real-time filter validation
- ✅ 20+ configurable filter fields

### UI/UX Features
- ✅ Dark mode (system preference)
- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Loading skeletons
- ✅ Error handling with user feedback
- ✅ Empty states for all lists
- ✅ Color-coded P&L (green/red)
- ✅ Accessibility compliant (ARIA labels)

## Production Build

```bash
# Build for production
pnpm build

# Test production build locally
pnpm start

# Output optimized static files
pnpm export  # For static hosting (no WebSocket)
```

## Deployment Options

### Vercel (Recommended)

```bash
pnpm build
vercel --prod
```

Set environment variables in Vercel dashboard:
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_WS_URL`

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t solscout-frontend .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://backend:3001 \
  -e NEXT_PUBLIC_WS_URL=ws://backend:3001 \
  solscout-frontend
```

### Static Export

For static hosting (GitHub Pages, S3, Netlify):

```bash
pnpm build
pnpm export
# Output in ./out directory
```

**Note**: WebSocket features require a running backend and won't work with static export.

## Troubleshooting

### Backend Connection Issues

```bash
# Check backend is running
curl http://localhost:3001/api/health

# Check WebSocket connection in browser console
# Should see: "WebSocket connected"
```

### CORS Errors

Add frontend URL to backend CORS config in `backend/.env`:

```env
CORS_ORIGINS=http://localhost:3000,https://yourdomain.com
```

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
pnpm install

# Type check
pnpm typecheck
```

### WebSocket Not Connecting

1. Verify backend WebSocket server is running
2. Check `NEXT_PUBLIC_WS_URL` in `.env.local`
3. Ensure no firewall blocking port 3001
4. Check browser console for connection errors

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [React Query (TanStack Query)](https://tanstack.com/query/latest)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeScript](https://www.typescriptlang.org/docs)
- [SolScout Backend](../backend/README.md)
- [Project Root README](../README.md)

## License

MIT License - See [LICENSE](../LICENSE) file for details

## Support

For issues and questions:

- **Backend issues**: Check [backend/README.md](../backend/README.md)
- **Frontend issues**: Check browser console (F12) for errors
- **WebSocket issues**: Verify backend is running and CORS is configured
- **Build issues**: Ensure Node.js 18+ and pnpm are installed
- **API errors**: Check network tab in browser DevTools

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for development guidelines.
