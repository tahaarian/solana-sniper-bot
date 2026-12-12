/**
 * Core type definitions for Solana Sniper Bot
 */

export enum TradingMode {
  PAPER = 'paper',
  LIVE = 'live',
}

export enum TradeStatus {
  PENDING = 'pending',
  OPEN = 'open',
  CLOSED = 'closed',
  FAILED = 'failed',
}

export enum TradeType {
  BUY = 'buy',
  SELL = 'sell',
}

export interface TokenData {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  
  // Market data
  priceUsd: number;
  priceNative: number;
  marketCapUsd: number;
  liquidityUsd: number;
  volume5m?: number;
  volume1h?: number;
  volume24h?: number;
  
  // Price changes
  priceChange5m?: number;
  priceChange1h?: number;
  priceChange24h?: number;
  
  // Metadata
  createdAt: Date;
  pairAddress: string;
  dexId: string;
  
  // Holder info
  holders?: number;
  transactions?: {
    buys: number;
    sells: number;
  };
  
  // Safety checks
  safetyInfo?: TokenSafetyInfo;
}

export interface TokenSafetyInfo {
  mintAuthority: boolean;
  freezeAuthority: boolean;
  liquidityLocked: boolean;
  top10HoldingsPercent?: number;
  developerHoldingsPercent?: number;
  rugPullRisk?: 'low' | 'medium' | 'high';
}

export interface FilterConfig {
  name: string;
  enabled: boolean;
  
  // Market cap filters
  minMarketCap?: number;
  maxMarketCap?: number;
  
  // Liquidity filters
  minLiquidity?: number;
  maxLiquidity?: number;
  
  // Age filters
  maxAge?: number; // minutes
  
  // Volume filters
  minVolume5m?: number;
  minVolume1h?: number;
  minVolume24h?: number;
  
  // Price change filters
  minPriceChange5m?: number;
  minPriceChange1h?: number;
  maxPriceChange5m?: number;
  
  // Holder filters
  minHolders?: number;
  maxTop10HoldingsPercent?: number;
  
  // Transaction filters
  minBuyPressure?: number; // Buy/Sell ratio
  minTransactions?: number;
  
  // Safety filters
  requireLiquidityLock?: boolean;
  requireNoMintAuth?: boolean;
  requireNoFreezeAuth?: boolean;
  maxDevHoldingsPercent?: number;
}

export interface TradingConfig {
  mode: TradingMode;
  
  // Position sizing
  maxPositionSize: number; // SOL
  minPositionSize: number; // SOL
  defaultPositionSize: number; // SOL
  
  // Risk management
  maxOpenPositions: number;
  maxDailyLoss: number; // SOL
  stopLossPercent: number;
  takeProfitPercent: number;
  trailingStopPercent?: number;
  
  // Execution
  maxSlippage: number; // percentage
  autoTrading: boolean;
  
  // Paper trading
  paperStartingBalance?: number;
  paperSimulateFees?: boolean;
  paperSimulateSlippage?: boolean;
}

export interface Trade {
  id: string;
  tokenAddress: string;
  type: TradeType;
  status: TradeStatus;
  
  // Entry
  entryPrice: number;
  entryAmount: number; // SOL
  entryTokenAmount: number;
  entryTimestamp: Date;
  entryTxSignature?: string;
  
  // Exit
  exitPrice?: number;
  exitAmount?: number; // SOL
  exitTimestamp?: Date;
  exitTxSignature?: string;
  
  // Fees
  networkFee: number; // SOL
  swapFee: number; // SOL
  totalFees: number; // SOL
  
  // PnL
  realizedPnL?: number; // SOL
  realizedPnLPercent?: number;
  
  // Stop loss / Take profit
  stopLossPrice?: number;
  takeProfitPrice?: number;
  
  // Metadata
  mode: TradingMode;
  strategyName?: string;
  notes?: string;
}

export interface Position {
  tokenAddress: string;
  tokenSymbol: string;
  amount: number; // token amount
  entryPrice: number;
  currentPrice: number;
  valueUsd: number;
  pnl: number;
  pnlPercent: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  tradeId: string;
  openedAt: Date;
}

export interface WalletBalance {
  sol: number;
  tokens: Array<{
    address: string;
    symbol: string;
    amount: number;
    valueUsd: number;
  }>;
  totalValueUsd: number;
}

export interface PaperWallet extends WalletBalance {
  startingBalance: number;
  totalPnL: number;
  totalPnLPercent: number;
}

export interface PerformanceMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  
  totalPnL: number;
  totalPnLPercent: number;
  
  averageWin: number;
  averageLoss: number;
  largestWin: number;
  largestLoss: number;
  
  profitFactor: number;
  sharpeRatio?: number;
  
  averageHoldTime: number; // minutes
  
  currentStreak: number;
  longestWinStreak: number;
  longestLoseStreak: number;
}

export interface ScanResult {
  token: TokenData;
  matchedFilters: string[];
  safetyScore: number;
  timestamp: Date;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}
