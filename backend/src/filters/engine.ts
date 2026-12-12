/**
 * Token Filter Engine
 * Applies multiple filters to determine if a token matches criteria
 */

import { TokenData, FilterConfig, ScanResult } from '../types';
import logger from '../utils/logger';

export class FilterEngine {
  private filters: Map<string, FilterConfig>;

  constructor() {
    this.filters = new Map();
    this.loadDefaultFilters();
  }

  /**
   * Load default filter configurations
   */
  private loadDefaultFilters(): void {
    const defaultFilter: FilterConfig = {
      name: 'Default',
      enabled: true,
      minMarketCap: 10000,
      maxMarketCap: 500000,
      minLiquidity: 5000,
      maxAge: 60,
      minVolume5m: 1000,
      minHolders: 20,
      maxTop10HoldingsPercent: 30,
      requireLiquidityLock: false,
      requireNoMintAuth: true,
      requireNoFreezeAuth: true,
      minBuyPressure: 2.0,
      minPriceChange5m: 10,
    };

    this.filters.set('default', defaultFilter);
  }

  /**
   * Add or update a filter
   */
  addFilter(id: string, config: FilterConfig): void {
    this.filters.set(id, config);
    logger.info(`Filter added: ${config.name}`);
  }

  /**
   * Remove a filter
   */
  removeFilter(id: string): void {
    this.filters.delete(id);
    logger.info(`Filter removed: ${id}`);
  }

  /**
   * Get all filters
   */
  getFilters(): FilterConfig[] {
    return Array.from(this.filters.values());
  }

  /**
   * Update filters (replace all)
   */
  updateFilters(newFilters: FilterConfig[]): void {
    this.filters.clear();
    newFilters.forEach((filter, index) => {
      this.filters.set(filter.name.toLowerCase().replace(/\s+/g, '-') || `filter-${index}`, filter);
    });
    logger.info(`Filters updated: ${newFilters.length} filters loaded`);
  }

  /**
   * Update single filter by name
   */
  updateFilter(name: string, updates: Partial<FilterConfig>): void {
    const _id = name.toLowerCase().replace(/\s+/g, '-');
    const existing = this.filters.get(_id);
    if (existing) {
      this.filters.set(_id, { ...existing, ...updates });
      logger.info(`Filter updated: ${name}`);
    } else {
      logger.warn(`Filter not found: ${name}`);
    }
  }

  /**
   * Apply filters to a token
   */
  applyFilters(token: TokenData): ScanResult | null {
    const matchedFilters: string[] = [];
    let totalScore = 0;
    let filterCount = 0;

    for (const [, filter] of this.filters) {
      if (!filter.enabled) continue;

      const result = this.checkFilter(token, filter);
      
      if (result.passed) {
        matchedFilters.push(filter.name);
        totalScore += result.score;
        filterCount++;
      }
    }

    // If no filters matched, return null
    if (matchedFilters.length === 0) {
      return null;
    }

    // Calculate average safety score
    const safetyScore = filterCount > 0 ? totalScore / filterCount : 0;

    return {
      token,
      matchedFilters,
      safetyScore,
      timestamp: new Date(),
    };
  }

  /**
   * Check if token passes a single filter
   */
  private checkFilter(
    token: TokenData,
    filter: FilterConfig
  ): { passed: boolean; score: number } {
    let score = 100;
    let penalties = 0;

    // Market cap checks
    if (filter.minMarketCap && token.marketCapUsd < filter.minMarketCap) {
      return { passed: false, score: 0 };
    }
    if (filter.maxMarketCap && token.marketCapUsd > filter.maxMarketCap) {
      return { passed: false, score: 0 };
    }

    // Liquidity checks
    if (filter.minLiquidity && token.liquidityUsd < filter.minLiquidity) {
      return { passed: false, score: 0 };
    }
    if (filter.maxLiquidity && token.liquidityUsd > filter.maxLiquidity) {
      return { passed: false, score: 0 };
    }

    // Age check
    if (filter.maxAge) {
      const ageMinutes = (Date.now() - token.createdAt.getTime()) / 1000 / 60;
      if (ageMinutes > filter.maxAge) {
        return { passed: false, score: 0 };
      }
    }

    // Volume checks
    if (filter.minVolume5m && (!token.volume5m || token.volume5m < filter.minVolume5m)) {
      penalties += 10;
    }
    if (filter.minVolume1h && (!token.volume1h || token.volume1h < filter.minVolume1h)) {
      penalties += 5;
    }
    if (filter.minVolume24h && (!token.volume24h || token.volume24h < filter.minVolume24h)) {
      penalties += 5;
    }

    // Price change checks
    if (filter.minPriceChange5m && (!token.priceChange5m || token.priceChange5m < filter.minPriceChange5m)) {
      penalties += 10;
    }
    if (filter.minPriceChange1h && (!token.priceChange1h || token.priceChange1h < filter.minPriceChange1h)) {
      penalties += 5;
    }

    // Holder checks
    if (filter.minHolders && token.holders && token.holders < filter.minHolders) {
      penalties += 15;
    }
    if (filter.maxTop10HoldingsPercent && token.safetyInfo?.top10HoldingsPercent) {
      if (token.safetyInfo.top10HoldingsPercent > filter.maxTop10HoldingsPercent) {
        penalties += 20;
      }
    }

    // Buy pressure check
    if (filter.minBuyPressure && token.transactions) {
      const { buys, sells } = token.transactions;
      if (sells > 0) {
        const buyPressure = buys / sells;
        if (buyPressure < filter.minBuyPressure) {
          penalties += 15;
        }
      }
    }

    // Safety checks
    if (filter.requireLiquidityLock && !token.safetyInfo?.liquidityLocked) {
      penalties += 25;
    }
    if (filter.requireNoMintAuth && token.safetyInfo?.mintAuthority) {
      penalties += 30;
    }
    if (filter.requireNoFreezeAuth && token.safetyInfo?.freezeAuthority) {
      penalties += 30;
    }

    // Calculate final score
    score -= penalties;

    // Must have at least 50 score to pass
    return { passed: score >= 50, score: Math.max(0, score) };
  }

  /**
   * Batch filter multiple tokens
   */
  batchFilter(tokens: TokenData[]): ScanResult[] {
    const results: ScanResult[] = [];

    for (const token of tokens) {
      const result = this.applyFilters(token);
      if (result) {
        results.push(result);
      }
    }

    // Sort by safety score (highest first)
    results.sort((a, b) => b.safetyScore - a.safetyScore);

    return results;
  }
}

// Singleton instance
let filterEngineInstance: FilterEngine | null = null;

export const getFilterEngine = (): FilterEngine => {
  if (!filterEngineInstance) {
    filterEngineInstance = new FilterEngine();
  }
  return filterEngineInstance;
};
