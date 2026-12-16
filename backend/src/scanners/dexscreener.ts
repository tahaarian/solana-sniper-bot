/**
 * DEX Screener API Integration
 * Fetches real-time token data from DEX Screener
 */

import axios from 'axios';
import { TokenData } from '../types';
import { defaultConfig } from '../config/default';
import logger from '../utils/logger';

const API_URL = defaultConfig.apis.dexscreener;

export interface DexScreenerPair {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  quoteToken: {
    address: string;
    name: string;
    symbol: string;
  };
  priceNative: string;
  priceUsd?: string;
  liquidity?: {
    usd: number;
    base: number;
    quote: number;
  };
  fdv?: number;
  marketCap?: number;
  pairCreatedAt?: number;
  volume?: {
    h24: number;
    h6: number;
    h1: number;
    m5: number;
  };
  priceChange?: {
    h24: number;
    h6: number;
    h1: number;
    m5: number;
  };
  txns?: {
    h24: { buys: number; sells: number };
    h6: { buys: number; sells: number };
    h1: { buys: number; sells: number };
    m5: { buys: number; sells: number };
  };
}

export class DexScreenerScanner {
  private lastScanTimestamp: number = 0;
  private cache: Map<string, TokenData> = new Map();
  private readonly CACHE_TTL = 30000; // 30 seconds

  /**
   * Fetch new token pairs on Solana
   */
  async scanNewPairs(): Promise<TokenData[]> {
    try {
      const now = Date.now();
      
      // Rate limiting: Don't scan more than once per 2 seconds
      if (now - this.lastScanTimestamp < 2000) {
        logger.debug('Rate limit: Skipping scan');
        return [];
      }

      this.lastScanTimestamp = now;

      logger.info('Starting DEX Screener scan...');

      // Try multiple endpoints to find active Solana tokens
      const endpoints = [
        // Top boosted tokens (most promoted/active)
        'https://api.dexscreener.com/token-boosts/top/v1',
        // Search for recent Solana activity
        `${API_URL}/dex/search?q=solana`,
      ];

      let allPairs: DexScreenerPair[] = [];

      for (const endpoint of endpoints) {
        try {
          logger.debug(`Fetching from: ${endpoint}`);
          
          const response = await axios.get(endpoint, {
            timeout: 10000,
            headers: {
              'User-Agent': 'SolScout/1.0',
            },
          });

          logger.debug(`Response status: ${response.status}, data type: ${typeof response.data}`);

          // Handle token-boosts endpoint (returns array of tokens)
          if (Array.isArray(response.data)) {
            logger.info(`Found ${response.data.length} boosted tokens`);
            
            // Fetch pair data for each boosted token
            for (const item of response.data.slice(0, 10)) { // Limit to 10 to avoid rate limits
              if (item.chainId === 'solana' && item.tokenAddress) {
                try {
                  const tokenData = await this.getTokenByAddress(item.tokenAddress);
                  if (tokenData) {
                    logger.debug(`Added token: ${tokenData.symbol} (${tokenData.address})`);
                    // Convert single token to pairs format for compatibility
                    const fakePair = this.tokenDataToPair(tokenData);
                    if (fakePair) allPairs.push(fakePair);
                  }
                  // Small delay to avoid rate limits
                  await new Promise(resolve => setTimeout(resolve, 200));
                } catch (err) {
                  logger.debug(`Failed to fetch token ${item.tokenAddress}: ${err}`);
                }
              }
            }
            continue;
          }

          // Handle search endpoint (returns pairs object)
          if (response.data && response.data.pairs) {
            const pairs: DexScreenerPair[] = response.data.pairs;
            logger.info(`Found ${pairs.length} pairs from search`);
            
            // Filter for Solana chain
            const solanaPairs = pairs.filter(pair => pair.chainId === 'solana');
            logger.info(`Filtered to ${solanaPairs.length} Solana pairs`);
            
            allPairs.push(...solanaPairs);
          }
        } catch (err) {
          logger.warn(`Endpoint ${endpoint} failed: ${err}`);
        }
      }

      if (allPairs.length === 0) {
        logger.warn('No pairs found from any endpoint');
        return [];
      }

      logger.info(`Total pairs collected: ${allPairs.length}`);
      
      // Filter for SOL pairs only (quote token is SOL)
      const solPairs = allPairs.filter(
        (pair) =>
          pair.quoteToken?.symbol === 'SOL' ||
          pair.quoteToken?.address === 'So11111111111111111111111111111111111111112'
      );

      logger.info(`Filtered to ${solPairs.length} SOL pairs`);

      const tokens = solPairs
        .map((pair) => this.convertToTokenData(pair))
        .filter((token): token is TokenData => token !== null);

      logger.info(`Successfully converted ${tokens.length} tokens`);

      return tokens;
    } catch (error) {
      logger.error(`DEX Screener scan error: ${error}`);
      if (error instanceof Error) {
        logger.error(`Error stack: ${error.stack}`);
      }
      return [];
    }
  }

  /**
   * Get token data by address
   */
  async getTokenByAddress(address: string): Promise<TokenData | null> {
    try {
      // Check cache
      const cached = this.cache.get(address);
      if (cached) {
        return cached;
      }

      const response = await axios.get(`${API_URL}/dex/tokens/${address}`, {
        timeout: 10000,
      });

      if (!response.data || !response.data.pairs || response.data.pairs.length === 0) {
        logger.warn(`No data found for token ${address}`);
        return null;
      }

      // Get the pair with highest liquidity
      const pairs: DexScreenerPair[] = response.data.pairs;
      const bestPair = pairs.reduce((prev, current) =>
        (current.liquidity?.usd || 0) > (prev.liquidity?.usd || 0) ? current : prev
      );

      const token = this.convertToTokenData(bestPair);
      
      if (token) {
        this.cache.set(address, token);
        setTimeout(() => this.cache.delete(address), this.CACHE_TTL);
      }

      return token;
    } catch (error) {
      logger.error(`Error fetching token ${address}: ${error}`);
      return null;
    }
  }

  /**
   * Convert TokenData back to DexScreenerPair format (for compatibility)
   */
  private tokenDataToPair(token: TokenData): DexScreenerPair | null {
    try {
      return {
        chainId: 'solana',
        dexId: token.dexId || 'raydium',
        url: `https://dexscreener.com/solana/${token.pairAddress || token.address}`,
        pairAddress: token.pairAddress || token.address,
        baseToken: {
          address: token.address,
          name: token.name,
          symbol: token.symbol,
        },
        quoteToken: {
          address: 'So11111111111111111111111111111111111111112',
          name: 'Wrapped SOL',
          symbol: 'SOL',
        },
        priceNative: token.priceNative?.toString() || '0',
        priceUsd: token.priceUsd?.toString(),
        liquidity: token.liquidityUsd ? {
          usd: token.liquidityUsd,
          base: 0,
          quote: 0,
        } : undefined,
        marketCap: token.marketCapUsd,
        pairCreatedAt: token.createdAt?.getTime(),
        volume: {
          h24: token.volume24h || 0,
          h6: 0,
          h1: token.volume1h || 0,
          m5: token.volume5m || 0,
        },
        priceChange: {
          h24: token.priceChange24h || 0,
          h6: 0,
          h1: token.priceChange1h || 0,
          m5: token.priceChange5m || 0,
        },
        txns: token.transactions ? {
          m5: { buys: token.transactions.buys, sells: token.transactions.sells },
          h1: { buys: 0, sells: 0 },
          h6: { buys: 0, sells: 0 },
          h24: { buys: 0, sells: 0 },
        } : undefined,
      };
    } catch (error) {
      logger.error(`Error converting token to pair: ${error}`);
      return null;
    }
  }

  /**
   * Convert DEX Screener pair to TokenData
   */
  private convertToTokenData(pair: DexScreenerPair): TokenData | null {
    try {
      // Relaxed requirements - we'll take what we can get
      if (!pair.baseToken || !pair.baseToken.address) {
        logger.debug('Skipping pair: missing baseToken');
        return null;
      }

      const priceUsd = pair.priceUsd ? parseFloat(pair.priceUsd) : 0;
      const liquidityUsd = pair.liquidity?.usd || 0;

      // Log what we found
      logger.debug(`Converting pair: ${pair.baseToken.symbol} - Price: $${priceUsd}, Liq: $${liquidityUsd}`);

      const createdAt = pair.pairCreatedAt
        ? new Date(pair.pairCreatedAt)
        : new Date();

      const token: TokenData = {
        address: pair.baseToken.address,
        symbol: pair.baseToken.symbol || 'UNKNOWN',
        name: pair.baseToken.name || pair.baseToken.symbol || 'Unknown Token',
        decimals: 9, // Default for most Solana tokens
        
        priceUsd,
        priceNative: pair.priceNative ? parseFloat(pair.priceNative) : 0,
        marketCapUsd: pair.marketCap || pair.fdv || 0,
        liquidityUsd,
        
        volume5m: pair.volume?.m5,
        volume1h: pair.volume?.h1,
        volume24h: pair.volume?.h24,
        
        priceChange5m: pair.priceChange?.m5,
        priceChange1h: pair.priceChange?.h1,
        priceChange24h: pair.priceChange?.h24,
        
        createdAt,
        pairAddress: pair.pairAddress,
        dexId: pair.dexId,
        
        transactions: pair.txns
          ? {
              buys: pair.txns.m5?.buys || 0,
              sells: pair.txns.m5?.sells || 0,
            }
          : undefined,
      };

      return token;
    } catch (error) {
      logger.error(`Error converting pair to token data: ${error}`);
      if (pair?.baseToken) {
        logger.error(`Failed pair: ${pair.baseToken.symbol} (${pair.baseToken.address})`);
      }
      return null;
    }
  }
}

// Singleton instance
let scannerInstance: DexScreenerScanner | null = null;

export const getDexScreenerScanner = (): DexScreenerScanner => {
  if (!scannerInstance) {
    scannerInstance = new DexScreenerScanner();
  }
  return scannerInstance;
};
