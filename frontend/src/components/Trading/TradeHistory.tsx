/**
 * Trade History Component
 * Displays closed trades with P&L
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useState } from 'react';

interface Trade {
  id: string;
  tokenAddress: string;
  tokenSymbol?: string;
  entryPrice: number;
  exitPrice?: number;
  amount: number;
  status: string;
  pnl?: number;
  pnlPercent?: number;
  entryTime: string;
  exitTime?: string;
  strategyName?: string;
}

export default function TradeHistory() {
  const [limit, setLimit] = useState(50);
  const [offset, setOffset] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['closedTrades', limit, offset],
    queryFn: () => api.getClosedTrades(limit, offset),
    refetchInterval: 10000,
  });

  const trades = data?.data || [];

  const formatPrice = (price: number) => {
    if (price < 0.000001) return price.toExponential(2);
    if (price < 0.01) return price.toFixed(6);
    return price.toFixed(4);
  };

  const formatPnL = (pnl: number) => {
    const sign = pnl >= 0 ? '+' : '';
    return `${sign}${pnl.toFixed(4)} SOL`;
  };

  const formatPercent = (percent: number) => {
    const sign = percent >= 0 ? '+' : '';
    return `${sign}${percent.toFixed(2)}%`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Trade History
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {trades.length} trades
        </span>
      </div>

      {trades.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p className="mt-4 text-gray-500 dark:text-gray-400">No closed trades yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Trades will appear here after they are closed
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                  Token
                </th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                  Entry
                </th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                  Exit
                </th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                  P&L
                </th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                  %
                </th>
                <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                  Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {trades.map((trade: Trade) => (
                <tr key={trade.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-2">
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {trade.tokenSymbol || 'Unknown'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                        {trade.tokenAddress.slice(0, 6)}...{trade.tokenAddress.slice(-4)}
                      </div>
                    </div>
                  </td>
                  <td className="text-right py-3 px-2 text-sm text-gray-900 dark:text-white font-mono">
                    {formatPrice(trade.entryPrice)}
                  </td>
                  <td className="text-right py-3 px-2 text-sm text-gray-900 dark:text-white font-mono">
                    {trade.exitPrice ? formatPrice(trade.exitPrice) : '-'}
                  </td>
                  <td className="text-right py-3 px-2">
                    <span
                      className={`text-sm font-semibold ${
                        (trade.pnl || 0) >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {trade.pnl ? formatPnL(trade.pnl) : '-'}
                    </span>
                  </td>
                  <td className="text-right py-3 px-2">
                    <span
                      className={`text-sm font-semibold ${
                        (trade.pnlPercent || 0) >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {trade.pnlPercent ? formatPercent(trade.pnlPercent) : '-'}
                    </span>
                  </td>
                  <td className="text-right py-3 px-2 text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(trade.exitTime || trade.entryTime)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {trades.length > 0 && (
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setOffset(Math.max(0, offset - limit))}
            disabled={offset === 0}
            className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 dark:disabled:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Showing {offset + 1} - {offset + trades.length}
          </span>
          <button
            onClick={() => setOffset(offset + limit)}
            disabled={trades.length < limit}
            className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600 dark:disabled:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
