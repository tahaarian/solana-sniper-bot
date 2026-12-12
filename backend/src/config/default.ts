/**
 * Default configuration values
 */

import { TradingMode } from '../types';

export const defaultConfig = {
  // Server
  server: {
    port: parseInt(process.env.API_PORT || '3001'),
    host: process.env.API_HOST || '0.0.0.0',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },

  // Trading
  trading: {
    mode: (process.env.TRADING_MODE || 'paper') as TradingMode,
    maxPositionSize: parseFloat(process.env.MAX_POSITION_SIZE || '0.1'),
    minPositionSize: parseFloat(process.env.MIN_POSITION_SIZE || '0.01'),
    defaultPositionSize: parseFloat(process.env.DEFAULT_POSITION_SIZE || '0.05'),
    maxOpenPositions: parseInt(process.env.MAX_OPEN_POSITIONS || '5'),
    maxDailyLoss: parseFloat(process.env.MAX_DAILY_LOSS || '0.5'),
    stopLossPercent: parseFloat(process.env.STOP_LOSS_PERCENT || '20'),
    takeProfitPercent: parseFloat(process.env.TAKE_PROFIT_PERCENT || '50'),
    trailingStopPercent: parseFloat(process.env.TRAILING_STOP_PERCENT || '10'),
    maxSlippage: parseFloat(process.env.MAX_SLIPPAGE || '5'),
    autoTrading: process.env.AUTO_TRADING_ENABLED === 'true',
  },

  // Paper trading
  paper: {
    startingBalance: parseFloat(process.env.PAPER_STARTING_BALANCE || '1.0'),
    simulateFees: process.env.PAPER_SIMULATE_FEES !== 'false',
    simulateSlippage: process.env.PAPER_SIMULATE_SLIPPAGE !== 'false',
    networkFee: parseFloat(process.env.PAPER_NETWORK_FEE || '0.000005'),
    swapFeePercent: parseFloat(process.env.PAPER_SWAP_FEE_PERCENT || '0.4'),
  },

  // Scanner
  scanner: {
    interval: parseInt(process.env.SCAN_INTERVAL || '3000'),
    dataSource: process.env.DATA_SOURCE || 'dexscreener',
    minMarketCap: parseFloat(process.env.MIN_MARKET_CAP || '10000'),
    maxMarketCap: parseFloat(process.env.MAX_MARKET_CAP || '1000000'),
    minLiquidity: parseFloat(process.env.MIN_LIQUIDITY || '5000'),
    maxTokenAge: parseInt(process.env.MAX_TOKEN_AGE || '60'),
  },

  // Solana
  solana: {
    rpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
    commitment: process.env.SOLANA_COMMITMENT || 'confirmed',
  },

  // APIs
  apis: {
    dexscreener: process.env.DEXSCREENER_API_URL || 'https://api.dexscreener.com/latest',
    jupiter: process.env.JUPITER_API_URL || 'https://quote-api.jup.ag/v6',
  },

  // Database
  database: {
    type: process.env.DATABASE_TYPE || 'sqlite',
    url: process.env.DATABASE_URL || './data/trades.db',
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || './logs/solscout.log',
    console: process.env.LOG_TO_CONSOLE !== 'false',
  },

  // Safety
  safety: {
    requireLiquidityLock: process.env.REQUIRE_LIQUIDITY_LOCK === 'true',
    requireNoMintAuth: process.env.REQUIRE_NO_MINT_AUTH === 'true',
    requireNoFreezeAuth: process.env.REQUIRE_NO_FREEZE_AUTH === 'true',
    maxTop10HoldingsPercent: parseFloat(process.env.MAX_TOP10_HOLDINGS_PERCENT || '30'),
    minUniqueHolders: parseInt(process.env.MIN_UNIQUE_HOLDERS || '20'),
    minBuyPressure: parseFloat(process.env.MIN_BUY_PRESSURE || '2.0'),
  },
};

export type Config = typeof defaultConfig;
