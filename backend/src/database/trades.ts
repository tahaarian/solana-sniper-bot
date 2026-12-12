/**
 * SQLite Database for trade history and analytics using sql.js
 * Pure JavaScript - no native compilation needed
 */

import initSqlJs, { Database } from 'sql.js';
import { Trade, PerformanceMetrics } from '../types';
import { defaultConfig } from '../config/default';
import logger from '../utils/logger';
import path from 'path';
import fs from 'fs';

export class TradeDatabase {
  private db: Database | null = null;
  private dbPath: string;
  private initialized: boolean = false;

  constructor() {
    this.dbPath = path.resolve(defaultConfig.database.url);
  }

  /**
   * Initialize database (must be called before use)
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const SQL = await initSqlJs();
      
      // Check if database file exists
      const dbDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      // Load existing database or create new one
      if (fs.existsSync(this.dbPath)) {
        const buffer = fs.readFileSync(this.dbPath);
        this.db = new SQL.Database(buffer);
        logger.info(`Database loaded: ${this.dbPath}`);
      } else {
        this.db = new SQL.Database();
        logger.info(`New database created: ${this.dbPath}`);
      }

      this.initTables();
      this.save(); // Save initial schema
      this.initialized = true;
    } catch (error) {
      logger.error('Failed to initialize database:', error);
      throw error;
    }
  }

  /**
   * Initialize database tables
   */
  private initTables(): void {
    if (!this.db) throw new Error('Database not initialized');

    // Trades table
    this.db.run(`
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
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_trades_token ON trades(token_address)`);
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status)`);
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_trades_mode ON trades(mode)`);
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_trades_timestamp ON trades(entry_timestamp)`);

    // Filters table
    this.db.run(`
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
    this.db.run(`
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

    this.db.run(`CREATE INDEX IF NOT EXISTS idx_scan_token ON scan_results(token_address)`);
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_scan_timestamp ON scan_results(timestamp)`);
  }

  /**
   * Save database to disk
   */
  private save(): void {
    if (!this.db) return;
    
    try {
      const data = this.db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(this.dbPath, buffer);
    } catch (error) {
      logger.error('Failed to save database:', error);
    }
  }

  /**
   * Save a trade
   */
  saveTrade(trade: Trade): void {
    if (!this.db) throw new Error('Database not initialized');

    this.db.run(`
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
    `, [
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
    ]);

    this.save();
  }

  /**
   * Get trade by ID
   */
  getTrade(id: string): Trade | null {
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec('SELECT * FROM trades WHERE id = ?', [id]);
    
    if (result.length === 0 || result[0].values.length === 0) {
      return null;
    }

    return this.rowToTrade(result[0].columns, result[0].values[0]);
  }

  /**
   * Get all trades
   */
  getAllTrades(limit = 100, offset = 0): Trade[] {
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT * FROM trades 
      ORDER BY entry_timestamp DESC 
      LIMIT ? OFFSET ?
    `, [limit, offset]);
    
    if (result.length === 0) return [];
    
    return result[0].values.map((row: any) => this.rowToTrade(result[0].columns, row));
  }

  /**
   * Get trades by status
   */
  getTradesByStatus(status: string): Trade[] {
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(
      'SELECT * FROM trades WHERE status = ? ORDER BY entry_timestamp DESC',
      [status]
    );
    
    if (result.length === 0) return [];
    
    return result[0].values.map((row: any) => this.rowToTrade(result[0].columns, row));
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(mode?: string): PerformanceMetrics {
    if (!this.db) throw new Error('Database not initialized');

    let query = `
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
      WHERE status = ?
    `;

    const params: any[] = ['closed'];
    
    if (mode) {
      query += ' AND mode = ?';
      params.push(mode);
    }

    const result = this.db.exec(query, params);
    
    if (result.length === 0 || result[0].values.length === 0) {
      return this.getEmptyMetrics();
    }

    const row = result[0].values[0];
    const columns = result[0].columns;
    
    // Map column names to values
    const data: any = {};
    columns.forEach((col: string, idx: number) => {
      data[col] = row[idx];
    });

    const totalTrades = data.total_trades || 0;
    const winningTrades = data.winning_trades || 0;
    const losingTrades = data.losing_trades || 0;
    const totalPnL = data.total_pnl || 0;
    const avgWin = data.avg_win || 0;
    const avgLoss = data.avg_loss || 0;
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
      largestWin: data.largest_win || 0,
      largestLoss: data.largest_loss || 0,
      profitFactor: totalLosses > 0 ? totalWins / totalLosses : 0,
      averageHoldTime: data.avg_hold_time || 0,
      currentStreak: 0, // Would need more complex query
      longestWinStreak: 0, // Would need more complex query
      longestLoseStreak: 0, // Would need more complex query
    };
  }

  /**
   * Get empty metrics
   */
  private getEmptyMetrics(): PerformanceMetrics {
    return {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      totalPnL: 0,
      totalPnLPercent: 0,
      averageWin: 0,
      averageLoss: 0,
      largestWin: 0,
      largestLoss: 0,
      profitFactor: 0,
      averageHoldTime: 0,
      currentStreak: 0,
      longestWinStreak: 0,
      longestLoseStreak: 0,
    };
  }

  /**
   * Convert database row to Trade object
   */
  private rowToTrade(columns: string[], values: any[]): Trade {
    const row: any = {};
    columns.forEach((col: string, idx: number) => {
      row[col] = values[idx];
    });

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
   * Close database connection and save
   */
  close(): void {
    if (this.db) {
      this.save();
      this.db.close();
      this.db = null;
      this.initialized = false;
    }
  }
}

// Singleton instance
let databaseInstance: TradeDatabase | null = null;

export const getDatabase = async (): Promise<TradeDatabase> => {
  if (!databaseInstance) {
    databaseInstance = new TradeDatabase();
    await databaseInstance.initialize();
  }
  return databaseInstance;
};
