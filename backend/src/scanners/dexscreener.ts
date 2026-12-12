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

      // Fetch latest pairs from Solana
      const response = await axios.get(`${API_URL}/dex/pairs/solana/latest`, {
        timeout: 10000,
      });

      if (!response.data || !response.data.pairs) {
        logger.warn('No pairs returned from DEX Screener');
        return [];
      }

      const pairs: DexScreenerPair[] = response.data.pairs;
      
      // Filter for SOL pairs only (quote token is SOL)
      const solPairs = pairs.filter(
        (pair) =>
          pair.quoteToken.symbol === 'SOL' ||
          pair.quoteToken.address === 'So11111111111111111111111111111111111111112'
      );

      const tokens = solPairs
        .map((pair) => this.convertToTokenData(pair))
        .filter((token): token is TokenData => token !== null);

      logger.info(`Scanned ${tokens.length} new SOL pairs from DEX Screener`);

      return tokens;
    } catch (error) {
      logger.error(`DEX Screener scan error: ${error}`);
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
   * Convert DEX Screener pair to TokenData
   */
  private convertToTokenData(pair: DexScreenerPair): TokenData | null {
    try {
      if (!pair.priceUsd || !pair.liquidity?.usd) {
        return null;
      }

      const createdAt = pair.pairCreatedAt
        ? new Date(pair.pairCreatedAt)
        : new Date();

      const token: TokenData = {
        address: pair.baseToken.address,
        symbol: pair.baseToken.symbol,
        name: pair.baseToken.name,
        decimals: 9, // Default for most Solana tokens
        
        priceUsd: parseFloat(pair.priceUsd),
        priceNative: parseFloat(pair.priceNative),
        marketCapUsd: pair.marketCap || pair.fdv || 0,
        liquidityUsd: pair.liquidity.usd,
        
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
