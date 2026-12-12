/**
 * Paper Trading Simulator
 * Simulates trades without touching real funds
 */

import { v4 as uuidv4 } from 'uuid';
import Big from 'big.js';
import { Trade, TradeType, TradeStatus, TradingMode, TokenData, PaperWallet } from '../types';
import { defaultConfig } from '../config/default';
import logger from '../utils/logger';

export class PaperTrader {
  private wallet: PaperWallet;
  private openTrades: Map<string, Trade>;

  constructor() {
    this.wallet = {
      sol: defaultConfig.paper.startingBalance,
      tokens: [],
      totalValueUsd: defaultConfig.paper.startingBalance * 100, // Assume $100 per SOL for initial
      startingBalance: defaultConfig.paper.startingBalance,
      totalPnL: 0,
      totalPnLPercent: 0,
    };
    this.openTrades = new Map();

    logger.info(`Paper trader initialized with ${this.wallet.sol} SOL`);
  }

  /**
   * Simulate buying a token
   */
  async buyToken(
    token: TokenData,
    amountSol: number,
    strategyName?: string
  ): Promise<{ success: boolean; trade?: Trade; error?: string }> {
    try {
      // Validate amount
      if (amountSol < defaultConfig.trading.minPositionSize) {
        return {
          success: false,
          error: `Amount too small. Minimum: ${defaultConfig.trading.minPositionSize} SOL`,
        };
      }

      if (amountSol > defaultConfig.trading.maxPositionSize) {
        return {
          success: false,
          error: `Amount too large. Maximum: ${defaultConfig.trading.maxPositionSize} SOL`,
        };
      }

      // Check wallet balance
      if (amountSol > this.wallet.sol) {
        return {
          success: false,
          error: `Insufficient balance. Available: ${this.wallet.sol} SOL`,
        };
      }

      // Check max open positions
      if (this.openTrades.size >= defaultConfig.trading.maxOpenPositions) {
        return {
          success: false,
          error: `Maximum open positions reached (${defaultConfig.trading.maxOpenPositions})`,
        };
      }

      // Calculate fees
      const networkFee = defaultConfig.paper.simulateFees
        ? defaultConfig.paper.networkFee
        : 0;

      const swapFeeAmount = defaultConfig.paper.simulateFees
        ? new Big(amountSol).mul(defaultConfig.paper.swapFeePercent).div(100).toNumber()
        : 0;

      const totalFees = networkFee + swapFeeAmount;

      // Calculate slippage
      let slippagePercent = 0;
      if (defaultConfig.paper.simulateSlippage) {
        // Realistic slippage based on liquidity
        const impactFactor = (amountSol * 100) / token.liquidityUsd; // Assume $100 per SOL
        slippagePercent = Math.min(impactFactor * 100, defaultConfig.trading.maxSlippage);
      }

      // Calculate effective price with slippage
      const effectivePrice = token.priceUsd * (1 + slippagePercent / 100);

      // Calculate token amount received
      const amountAfterFees = amountSol - totalFees;
      const tokenAmount = (amountAfterFees * 100) / effectivePrice; // Assume $100 per SOL

      // Calculate stop loss and take profit prices
      const stopLossPrice = effectivePrice * (1 - defaultConfig.trading.stopLossPercent / 100);
      const takeProfitPrice = effectivePrice * (1 + defaultConfig.trading.takeProfitPercent / 100);

      // Create trade record
      const trade: Trade = {
        id: uuidv4(),
        tokenAddress: token.address,
        type: TradeType.BUY,
        status: TradeStatus.OPEN,
        entryPrice: effectivePrice,
        entryAmount: amountSol,
        entryTokenAmount: tokenAmount,
        entryTimestamp: new Date(),
        networkFee,
        swapFee: swapFeeAmount,
        totalFees,
        stopLossPrice,
        takeProfitPrice,
        mode: TradingMode.PAPER,
        strategyName,
      };

      // Update wallet
      this.wallet.sol -= amountSol;
      this.wallet.tokens.push({
        address: token.address,
        symbol: token.symbol,
        amount: tokenAmount,
        valueUsd: amountAfterFees * 100, // Assume $100 per SOL
      });

      // Store trade
      this.openTrades.set(trade.id, trade);

      logger.info(
        `Paper BUY executed: ${tokenAmount.toFixed(2)} ${token.symbol} @ $${effectivePrice.toFixed(8)} | Cost: ${amountSol} SOL | Fees: ${totalFees.toFixed(6)} SOL | Slippage: ${slippagePercent.toFixed(2)}%`
      );

      return { success: true, trade };
    } catch (error) {
      logger.error(`Paper buy error: ${error}`);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Simulate selling a token
   */
  async sellToken(
    tradeId: string,
    currentPrice: number,
    reason?: string
  ): Promise<{ success: boolean; trade?: Trade; error?: string }> {
    try {
      const trade = this.openTrades.get(tradeId);
      if (!trade) {
        return { success: false, error: 'Trade not found' };
      }

      // Calculate fees
      const networkFee = defaultConfig.paper.simulateFees
        ? defaultConfig.paper.networkFee
        : 0;

      // Calculate value in SOL
      const valueUsd = trade.entryTokenAmount * currentPrice;
      const valueSol = valueUsd / 100; // Assume $100 per SOL

      const swapFeeAmount = defaultConfig.paper.simulateFees
        ? new Big(valueSol).mul(defaultConfig.paper.swapFeePercent).div(100).toNumber()
        : 0;

      const totalFees = networkFee + swapFeeAmount;

      // Calculate slippage
      let slippagePercent = 0;
      if (defaultConfig.paper.simulateSlippage) {
        slippagePercent = Math.min(0.5, defaultConfig.trading.maxSlippage); // Smaller slippage on sells
      }

      const effectivePrice = currentPrice * (1 - slippagePercent / 100);
      const exitAmount = (trade.entryTokenAmount * effectivePrice) / 100 - totalFees; // Convert to SOL

      // Calculate PnL
      const realizedPnL = exitAmount - trade.entryAmount;
      const realizedPnLPercent = (realizedPnL / trade.entryAmount) * 100;

      // Update trade
      trade.status = TradeStatus.CLOSED;
      trade.exitPrice = effectivePrice;
      trade.exitAmount = exitAmount;
      trade.exitTimestamp = new Date();
      trade.realizedPnL = realizedPnL;
      trade.realizedPnLPercent = realizedPnLPercent;
      trade.networkFee += networkFee;
      trade.swapFee += swapFeeAmount;
      trade.totalFees += totalFees;
      if (reason) {
        trade.notes = reason;
      }

      // Update wallet
      this.wallet.sol += exitAmount;
      this.wallet.tokens = this.wallet.tokens.filter(
        (t) => t.address !== trade.tokenAddress
      );

      // Update total PnL
      this.wallet.totalPnL += realizedPnL;
      this.wallet.totalPnLPercent =
        ((this.wallet.sol - this.wallet.startingBalance) / this.wallet.startingBalance) * 100;

      // Remove from open trades and add to history
      this.openTrades.delete(tradeId);
      this.addClosedTrade(trade);

      logger.info(
        `Paper SELL executed: ${trade.entryTokenAmount.toFixed(2)} tokens @ $${effectivePrice.toFixed(8)} | Received: ${exitAmount.toFixed(6)} SOL | PnL: ${realizedPnL > 0 ? '+' : ''}${realizedPnL.toFixed(6)} SOL (${realizedPnLPercent > 0 ? '+' : ''}${realizedPnLPercent.toFixed(2)}%) | ${reason || ''}`
      );

      return { success: true, trade };
    } catch (error) {
      logger.error(`Paper sell error: ${error}`);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Check if stop loss or take profit hit
   */
  checkExitConditions(tradeId: string, currentPrice: number): {
    shouldExit: boolean;
    reason?: string;
  } {
    const trade = this.openTrades.get(tradeId);
    if (!trade) {
      return { shouldExit: false };
    }

    // Check stop loss
    if (trade.stopLossPrice && currentPrice <= trade.stopLossPrice) {
      return {
        shouldExit: true,
        reason: `Stop Loss Hit: $${currentPrice.toFixed(8)} <= $${trade.stopLossPrice.toFixed(8)}`,
      };
    }

    // Check take profit
    if (trade.takeProfitPrice && currentPrice >= trade.takeProfitPrice) {
      return {
        shouldExit: true,
        reason: `Take Profit Hit: $${currentPrice.toFixed(8)} >= $${trade.takeProfitPrice.toFixed(8)}`,
      };
    }

    return { shouldExit: false };
  }

  /**
   * Get wallet balance
   */
  getWallet(): PaperWallet {
    return { ...this.wallet };
  }

  /**
   * Get open trades
   */
  getOpenTrades(): Trade[] {
    return Array.from(this.openTrades.values());
  }

  /**
   * Get closed trades (for history)
   */
  private closedTrades: Trade[] = [];

  /**
   * Store closed trade in history
   */
  private addClosedTrade(trade: Trade): void {
    this.closedTrades.push(trade);
    // Keep only last 1000 trades
    if (this.closedTrades.length > 1000) {
      this.closedTrades.shift();
    }
  }

  /**
   * Get closed trades with pagination
   */
  getClosedTrades(limit = 50, offset = 0): Trade[] {
    return this.closedTrades
      .slice()
      .reverse()
      .slice(offset, offset + limit);
  }

  /**
   * Get analytics
   */
  getAnalytics(): {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    totalPnL: number;
    totalFees: number;
    profitFactor: number;
    averageWin: number;
    averageLoss: number;
    largestWin: number;
    largestLoss: number;
    averageHoldTime: number;
    sharpeRatio: number;
  } {
    const closedTrades = this.closedTrades;
    const totalTrades = closedTrades.length;
    
    if (totalTrades === 0) {
      return {
        totalTrades: 0,
        winningTrades: 0,
        losingTrades: 0,
        winRate: 0,
        totalPnL: 0,
        totalFees: 0,
        profitFactor: 0,
        averageWin: 0,
        averageLoss: 0,
        largestWin: 0,
        largestLoss: 0,
        averageHoldTime: 0,
        sharpeRatio: 0,
      };
    }

    const wins = closedTrades.filter(t => (t.realizedPnL || 0) > 0);
    const losses = closedTrades.filter(t => (t.realizedPnL || 0) < 0);
    
    const totalPnL = closedTrades.reduce((sum, t) => sum + (t.realizedPnL || 0), 0);
    const totalFees = closedTrades.reduce((sum, t) => sum + t.totalFees, 0);
    
    const totalWinAmount = wins.reduce((sum, t) => sum + (t.realizedPnL || 0), 0);
    const totalLossAmount = Math.abs(losses.reduce((sum, t) => sum + (t.realizedPnL || 0), 0));
    
    const profitFactor = totalLossAmount > 0 ? totalWinAmount / totalLossAmount : 0;
    
    const averageWin = wins.length > 0 ? totalWinAmount / wins.length : 0;
    const averageLoss = losses.length > 0 ? totalLossAmount / losses.length : 0;
    
    const largestWin = wins.length > 0 ? Math.max(...wins.map(t => t.realizedPnL || 0)) : 0;
    const largestLoss = losses.length > 0 ? Math.min(...losses.map(t => t.realizedPnL || 0)) : 0;
    
    // Calculate average hold time in minutes
    const holdTimes = closedTrades
      .filter(t => t.exitTimestamp && t.entryTimestamp)
      .map(t => {
        const exit = t.exitTimestamp!.getTime();
        const entry = t.entryTimestamp.getTime();
        return (exit - entry) / 1000 / 60; // minutes
      });
    
    const averageHoldTime = holdTimes.length > 0
      ? holdTimes.reduce((sum, t) => sum + t, 0) / holdTimes.length
      : 0;
    
    // Simple Sharpe ratio calculation (assuming risk-free rate = 0)
    const returns = closedTrades.map(t => (t.realizedPnLPercent || 0) / 100);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const stdDev = Math.sqrt(
      returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length
    );
    const sharpeRatio = stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0; // Annualized

    return {
      totalTrades,
      winningTrades: wins.length,
      losingTrades: losses.length,
      winRate: (wins.length / totalTrades) * 100,
      totalPnL,
      totalFees,
      profitFactor,
      averageWin,
      averageLoss,
      largestWin,
      largestLoss,
      averageHoldTime,
      sharpeRatio,
    };
  }

  /**
   * Reset wallet (for testing)
   */
  reset(): void {
    this.wallet = {
      sol: defaultConfig.paper.startingBalance,
      tokens: [],
      totalValueUsd: defaultConfig.paper.startingBalance * 100,
      startingBalance: defaultConfig.paper.startingBalance,
      totalPnL: 0,
      totalPnLPercent: 0,
    };
    this.openTrades.clear();
    this.closedTrades = [];
    logger.info('Paper wallet reset');
  }
}

// Singleton instance
let paperTraderInstance: PaperTrader | null = null;

export const getPaperTrader = (): PaperTrader => {
  if (!paperTraderInstance) {
    paperTraderInstance = new PaperTrader();
  }
  return paperTraderInstance;
};
