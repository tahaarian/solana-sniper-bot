/**
 * Solana Sniper Bot - Backend Entry Point
 */

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import dotenv from 'dotenv';
import { defaultConfig } from './config/default';
import logger from './utils/logger';
import { getDexScreenerScanner } from './scanners/dexscreener';
import { getFilterEngine } from './filters/engine';
import { getPaperTrader } from './trader/paper';
import { getDatabase } from './database/trades';
import { TradingMode } from './types';

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
const server = createServer(app);

// Middleware
app.use(cors({ origin: defaultConfig.server.corsOrigin }));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  return res.json({
    status: 'ok',
    mode: defaultConfig.trading.mode,
    timestamp: new Date().toISOString(),
  });
});

// Get configuration
app.get('/api/config', (_req, res) => {
  return res.json({
    success: true,
    data: {
      mode: defaultConfig.trading.mode,
      trading: defaultConfig.trading,
      paper: defaultConfig.paper,
      scanner: defaultConfig.scanner,
      safety: defaultConfig.safety,
    },
  });
});

// Get wallet balance
app.get('/api/wallet', (_req, res) => {
  if (defaultConfig.trading.mode === TradingMode.PAPER) {
    const paperTrader = getPaperTrader();
    const wallet = paperTrader.getWallet();
    
    return res.json({
      success: true,
      data: wallet,
    });
  } else {
    return res.json({
      success: false,
      error: 'Live wallet not implemented yet',
    });
  }
});

// Get open trades
app.get('/api/trades/open', (_req, res) => {
  if (defaultConfig.trading.mode === TradingMode.PAPER) {
    const paperTrader = getPaperTrader();
    const trades = paperTrader.getOpenTrades();
    
    return res.json({
      success: true,
      data: trades,
    });
  } else {
    return res.json({
      success: true,
      data: [],
    });
  }
});

// Manual buy
app.post('/api/trade/buy', async (req, res) => {
  try {
    const { tokenAddress, amount, strategyName } = req.body;

    if (!tokenAddress || !amount) {
      return res.status(400).json({
        success: false,
        error: 'tokenAddress and amount are required',
      });
    }

    if (defaultConfig.trading.mode === TradingMode.PAPER) {
      const scanner = getDexScreenerScanner();
      const token = await scanner.getTokenByAddress(tokenAddress);

      if (!token) {
        return res.status(404).json({
          success: false,
          error: 'Token not found',
        });
      }

      const paperTrader = getPaperTrader();
      const result = await paperTrader.buyToken(token, amount, strategyName);

      return res.json(result);
    } else {
      return res.status(501).json({
        success: false,
        error: 'Live trading not implemented yet',
      });
    }
  } catch (error) {
    logger.error(`Buy error: ${error}`);
    return res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

// Manual sell
app.post('/api/trade/sell', async (req, res) => {
  try {
    const { tradeId, currentPrice, reason } = req.body;

    if (!tradeId || !currentPrice) {
      return res.status(400).json({
        success: false,
        error: 'tradeId and currentPrice are required',
      });
    }

    if (defaultConfig.trading.mode === TradingMode.PAPER) {
      const paperTrader = getPaperTrader();
      const result = await paperTrader.sellToken(tradeId, currentPrice, reason);

      return res.json(result);
    } else {
      return res.status(501).json({
        success: false,
        error: 'Live trading not implemented yet',
      });
    }
  } catch (error) {
    logger.error(`Sell error: ${error}`);
    return res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

// Get filters
app.get('/api/filters', (_req, res) => {
  const filterEngine = getFilterEngine();
  const filters = filterEngine.getFilters();
  
  return res.json({
    success: true,
    data: filters,
  });
});

// Update filters
app.put('/api/filters', (req, res) => {
  try {
    const filterEngine = getFilterEngine();
    filterEngine.updateFilters(req.body);
    
    logger.info('Filters updated via API');
    
    return res.json({
      success: true,
      data: filterEngine.getFilters(),
    });
  } catch (error) {
    logger.error(`Filter update error: ${error}`);
    return res.status(400).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

// Get analytics
app.get('/api/analytics', (_req, res) => {
  try {
    if (defaultConfig.trading.mode === TradingMode.PAPER) {
      const paperTrader = getPaperTrader();
      const analytics = paperTrader.getAnalytics();
      
      return res.json({
        success: true,
        data: analytics,
      });
    } else {
      return res.json({
        success: true,
        data: {
          totalTrades: 0,
          winningTrades: 0,
          losingTrades: 0,
          winRate: 0,
          totalPnL: 0,
          totalFees: 0,
          profitFactor: 0,
          averageWin: 0,
          averageLoss: 0,
        },
      });
    }
  } catch (error) {
    logger.error(`Analytics error: ${error}`);
    return res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

// Get closed trades
app.get('/api/trades/closed', (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    if (defaultConfig.trading.mode === TradingMode.PAPER) {
      const paperTrader = getPaperTrader();
      const trades = paperTrader.getClosedTrades(
        Number(limit),
        Number(offset)
      );
      
      return res.json({
        success: true,
        data: trades,
      });
    } else {
      return res.json({
        success: true,
        data: [],
      });
    }
  } catch (error) {
    logger.error(`Closed trades error: ${error}`);
    return res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

// Get token price (for real-time updates)
app.get('/api/token/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const scanner = getDexScreenerScanner();
    const token = await scanner.getTokenByAddress(address);
    
    if (!token) {
      return res.status(404).json({
        success: false,
        error: 'Token not found',
      });
    }
    
    return res.json({
      success: true,
      data: token,
    });
  } catch (error) {
    logger.error(`Token fetch error: ${error}`);
    return res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

// Scan tokens
app.get('/api/scan', async (_req, res) => {
  try {
    const scanner = getDexScreenerScanner();
    const tokens = await scanner.scanNewPairs();
    
    const filterEngine = getFilterEngine();
    const filtered = filterEngine.batchFilter(tokens);
    
    return res.json({
      success: true,
      data: {
        total: tokens.length,
        matched: filtered.length,
        results: filtered,
      },
    });
  } catch (error) {
    logger.error(`Scan error: ${error}`);
    return res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

// WebSocket for real-time updates
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  logger.info('WebSocket client connected');

  ws.on('message', (message) => {
    logger.debug(`Received: ${message}`);
  });

  ws.on('close', () => {
    logger.info('WebSocket client disconnected');
  });
});

// Start scanner loop
let scannerInterval: NodeJS.Timeout | null = null;

const startScanner = () => {
  logger.info('Starting scanner...');
  
  scannerInterval = setInterval(async () => {
    try {
      const scanner = getDexScreenerScanner();
      const tokens = await scanner.scanNewPairs();
      
      const filterEngine = getFilterEngine();
      const filtered = filterEngine.batchFilter(tokens);
      
      if (filtered.length > 0) {
        logger.info(`Found ${filtered.length} matching tokens`);
        
        // Broadcast to WebSocket clients
        wss.clients.forEach((client) => {
          if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify({
              type: 'scan_result',
              data: filtered,
            }));
          }
        });
      }
    } catch (error) {
      logger.error(`Scanner error: ${error}`);
    }
  }, defaultConfig.scanner.interval);
};

// Start server with async initialization
(async () => {
  try {
    // Initialize database
    await getDatabase();
    logger.info('Database initialized successfully');

    server.listen(defaultConfig.server.port, defaultConfig.server.host, () => {
      logger.info(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║               🎯 SOLANA SNIPER BOT - STARTED                ║
║                                                              ║
║  Mode:    ${defaultConfig.trading.mode.toUpperCase().padEnd(50)}  ║
║  API:     http://${defaultConfig.server.host}:${defaultConfig.server.port.toString().padEnd(42)}  ║
║  Scanner: Every ${(defaultConfig.scanner.interval / 1000).toString()}s${' '.repeat(42)}  ║
║                                                              ║
${defaultConfig.trading.mode === TradingMode.PAPER ? '║  💰 Paper Trading: ' + defaultConfig.paper.startingBalance + ' SOL' + ' '.repeat(32) + ' ║' : '║  ⚠️  LIVE TRADING MODE - USE WITH CAUTION' + ' '.repeat(21) + ' ║'}
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
      `);

      // Start scanner
      startScanner();
    });
  } catch (error) {
    logger.error(`Failed to initialize database: ${error}`);
    process.exit(1);
  }
})();

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down...');
  
  if (scannerInterval) {
    clearInterval(scannerInterval);
  }
  
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});
