/**
 * SQLite Database for trade history and analytics
 */

import Database from 'better-sqlite3';
import { Trade, PerformanceMetrics } from '../types';
import { defaultConfig } from '../config/default';
import logger from '../utils/logger';
import path from 'path';
import fs from 'fs';

export class TradeDatabase {
  private db: Database.Database;

  constructor() {
    // Ensure data directory exists
    const dbPath = path.resolve(defaultConfig.database.url);
    const dbDir = path.dirname(dbPath);
    
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    this.db = new Database(dbPath);
    this.initTables();
    logger.info(`Database initialized: ${dbPath}`);
  }

  /**
   * Initialize database tables
   */
  private initTables(): void {
    // Trades table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS trades (
        id TEXT PRIMARY KEY,
        token_address TEXT NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL,
        entry_price REAL NOT NULL,
        entry_amount REAL NOT NULL,
        entry_token_amount REAL NOT NULL,
        entry_timestamp INTEGER NOT NULL,
        entry_tx_signature TEXT,
        exit_price REAL,
        exit_amount REAL,
        exit_timestamp INTEGER,
        exit_tx_signature TEXT,
        network_fee REAL NOT NULL,
        swap_fee REAL NOT NULL,
        total_fees REAL NOT NULL,
        realized_pnl REAL,
        realized_pnl_percent REAL,
        stop_loss_price REAL,
        take_profit_price REAL,
        mode TEXT NOT NULL,
        strategy_name TEXT,
        notes TEXT,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      )
    `);

    // Create indexes
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_trades_token ON trades(token_address);
      CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status);
      CREATE INDEX IF NOT EXISTS idx_trades_mode ON trades(mode);
      CREATE INDEX IF NOT EXISTS idx_trades_timestamp ON trades(entry_timestamp);
    `);

    // Filters table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS filters (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        config TEXT NOT NULL,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      )
    `);

    // Scan results table (for analytics)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS scan_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token_address TEXT NOT NULL,
        token_symbol TEXT NOT NULL,
        matched_filters TEXT NOT NULL,
        safety_score REAL NOT NULL,
        market_cap REAL NOT NULL,
        liquidity REAL NOT NULL,
        volume_5m REAL,
        price_change_5m REAL,
        timestamp INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      )
    `);

    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_scan_token ON scan_results(token_address);
      CREATE INDEX IF NOT EXISTS idx_scan_timestamp ON scan_results(timestamp);
    `);
  }

  /**
   * Save a trade
   */
  saveTrade(trade: Trade): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO trades (
        id, token_address, type, status,
        entry_price, entry_amount, entry_token_amount,
        entry_timestamp, entry_tx_signature,
        exit_price, exit_amount, exit_timestamp, exit_tx_signature,
        network_fee, swap_fee, total_fees,
        realized_pnl, realized_pnl_percent,
        stop_loss_price, take_profit_price,
        mode, strategy_name, notes
      ) VALUES (
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?,
        ?, ?, ?
      )
    `);

    stmt.run(
      trade.id,
      trade.tokenAddress,
      trade.type,
      trade.status,
      trade.entryPrice,
      trade.entryAmount,
      trade.entryTokenAmount,
      trade.entryTimestamp.getTime(),
      trade.entryTxSignature || null,
      trade.exitPrice || null,
      trade.exitAmount || null,
      trade.exitTimestamp?.getTime() || null,
      trade.exitTxSignature || null,
      trade.networkFee,
      trade.swapFee,
      trade.totalFees,
      trade.realizedPnL || null,
      trade.realizedPnLPercent || null,
      trade.stopLossPrice || null,
      trade.takeProfitPrice || null,
      trade.mode,
      trade.strategyName || null,
      trade.notes || null
    );
  }

  /**
   * Get trade by ID
   */
  getTrade(id: string): Trade | null {
    const stmt = this.db.prepare('SELECT * FROM trades WHERE id = ?');
    const row = stmt.get(id) as any;
    
    return row ? this.rowToTrade(row) : null;
  }

  /**
   * Get all trades
   */
  getAllTrades(limit = 100, offset = 0): Trade[] {
    const stmt = this.db.prepare(`
      SELECT * FROM trades 
      ORDER BY entry_timestamp DESC 
      LIMIT ? OFFSET ?
    `);
    
    const rows = stmt.all(limit, offset) as any[];
    return rows.map(row => this.rowToTrade(row));
  }

  /**
   * Get trades by status
   */
  getTradesByStatus(status: string): Trade[] {
    const stmt = this.db.prepare('SELECT * FROM trades WHERE status = ? ORDER BY entry_timestamp DESC');
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.rowToTrade(row));
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(mode?: string): PerformanceMetrics {
    let whereClause = '';
    const params: any[] = [];
    
    if (mode) {
      whereClause = 'WHERE mode = ? AND status = ?';
      params.push(mode, 'closed');
    } else {
      whereClause = 'WHERE status = ?';
      params.push('closed');
    }

    const stmt = this.db.prepare(`
      SELECT 
        COUNT(*) as total_trades,
        SUM(CASE WHEN realized_pnl > 0 THEN 1 ELSE 0 END) as winning_trades,
        SUM(CASE WHEN realized_pnl < 0 THEN 1 ELSE 0 END) as losing_trades,
        SUM(realized_pnl) as total_pnl,
        AVG(CASE WHEN realized_pnl > 0 THEN realized_pnl END) as avg_win,
        AVG(CASE WHEN realized_pnl < 0 THEN realized_pnl END) as avg_loss,
        MAX(realized_pnl) as largest_win,
        MIN(realized_pnl) as largest_loss,
        AVG((exit_timestamp - entry_timestamp) / 60000.0) as avg_hold_time
      FROM trades
      ${whereClause}
    `);

    const result = stmt.get(...params) as any;

    const totalTrades = result.total_trades || 0;
    const winningTrades = result.winning_trades || 0;
    const losingTrades = result.losing_trades || 0;
    const totalPnL = result.total_pnl || 0;
    const avgWin = result.avg_win || 0;
    const avgLoss = result.avg_loss || 0;
    const totalWins = avgWin * winningTrades;
    const totalLosses = Math.abs(avgLoss * losingTrades);

    return {
      totalTrades,
      winningTrades,
      losingTrades,
      winRate: totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0,
      totalPnL,
      totalPnLPercent: 0, // Calculated elsewhere based on starting balance
      averageWin: avgWin,
      averageLoss: avgLoss,
      largestWin: result.largest_win || 0,
      largestLoss: result.largest_loss || 0,
      profitFactor: totalLosses > 0 ? totalWins / totalLosses : 0,
      averageHoldTime: result.avg_hold_time || 0,
      currentStreak: 0, // Would need more complex query
      longestWinStreak: 0, // Would need more complex query
      longestLoseStreak: 0, // Would need more complex query
    };
  }

  /**
   * Convert database row to Trade object
   */
  private rowToTrade(row: any): Trade {
    return {
      id: row.id,
      tokenAddress: row.token_address,
      type: row.type,
      status: row.status,
      entryPrice: row.entry_price,
      entryAmount: row.entry_amount,
      entryTokenAmount: row.entry_token_amount,
      entryTimestamp: new Date(row.entry_timestamp),
      entryTxSignature: row.entry_tx_signature,
      exitPrice: row.exit_price,
      exitAmount: row.exit_amount,
      exitTimestamp: row.exit_timestamp ? new Date(row.exit_timestamp) : undefined,
      exitTxSignature: row.exit_tx_signature,
      networkFee: row.network_fee,
      swapFee: row.swap_fee,
      totalFees: row.total_fees,
      realizedPnL: row.realized_pnl,
      realizedPnLPercent: row.realized_pnl_percent,
      stopLossPrice: row.stop_loss_price,
      takeProfitPrice: row.take_profit_price,
      mode: row.mode,
      strategyName: row.strategy_name,
      notes: row.notes,
    };
  }

  /**
   * Close database connection
   */
  close(): void {
    this.db.close();
  }
}

// Singleton instance
let databaseInstance: TradeDatabase | null = null;

export const getDatabase = (): TradeDatabase => {
  if (!databaseInstance) {
    databaseInstance = new TradeDatabase();
  }
  return databaseInstance;
};
