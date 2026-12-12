/**
 * Performance Metrics Card
 * Shows trading statistics and analytics
 */

'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'

interface PerformanceCardProps {
  mode: 'paper' | 'live'
}

export default function PerformanceCard({ mode }: PerformanceCardProps) {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: api.getAnalytics,
    refetchInterval: 10000,
  })

  const stats = analytics?.data || {}

  const formatPercent = (value: number | undefined) => {
    if (value === undefined || value === null) return 'N/A'
    return `${value.toFixed(1)}%`
  }

  const formatNumber = (value: number | undefined) => {
    if (value === undefined || value === null) return 'N/A'
    return value.toFixed(4)
  }

  const formatDuration = (minutes: number | undefined) => {
    if (!minutes) return 'N/A'
    if (minutes < 60) return `${Math.round(minutes)}m`
    return `${(minutes / 60).toFixed(1)}h`
  }

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Performance Metrics
        </h3>
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          mode === 'paper' 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
            : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
        }`}>
          {mode === 'paper' ? 'Paper Trading' : 'Live Trading'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Total Trades */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Trades</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.totalTrades || 0}
          </div>
        </div>

        {/* Win Rate */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Win Rate</div>
          <div className={`text-2xl font-bold ${
            (stats.winRate || 0) >= 50 
              ? 'text-green-600 dark:text-green-400'
              : 'text-red-600 dark:text-red-400'
          }`}>
            {formatPercent(stats.winRate)}
          </div>
        </div>

        {/* Total P&L */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total P&L</div>
          <div className={`text-xl font-bold ${
            (stats.totalPnL || 0) >= 0
              ? 'text-green-600 dark:text-green-400'
              : 'text-red-600 dark:text-red-400'
          }`}>
            {stats.totalPnL !== undefined ? (
              <>
                {stats.totalPnL >= 0 ? '+' : ''}
                {formatNumber(stats.totalPnL)} SOL
              </>
            ) : 'N/A'}
          </div>
        </div>

        {/* Profit Factor */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Profit Factor</div>
          <div className={`text-xl font-bold ${
            (stats.profitFactor || 0) >= 1
              ? 'text-green-600 dark:text-green-400'
              : 'text-red-600 dark:text-red-400'
          }`}>
            {stats.profitFactor !== undefined ? stats.profitFactor.toFixed(2) : 'N/A'}
          </div>
        </div>

        {/* Average Win */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Win</div>
          <div className="text-lg font-semibold text-green-600 dark:text-green-400">
            {stats.avgWin !== undefined ? `+${formatNumber(stats.avgWin)} SOL` : 'N/A'}
          </div>
        </div>

        {/* Average Loss */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Loss</div>
          <div className="text-lg font-semibold text-red-600 dark:text-red-400">
            {stats.avgLoss !== undefined ? `${formatNumber(stats.avgLoss)} SOL` : 'N/A'}
          </div>
        </div>

        {/* Largest Win */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Largest Win</div>
          <div className="text-lg font-semibold text-green-600 dark:text-green-400">
            {stats.largestWin !== undefined ? `+${formatNumber(stats.largestWin)} SOL` : 'N/A'}
          </div>
        </div>

        {/* Largest Loss */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Largest Loss</div>
          <div className="text-lg font-semibold text-red-600 dark:text-red-400">
            {stats.largestLoss !== undefined ? `${formatNumber(stats.largestLoss)} SOL` : 'N/A'}
          </div>
        </div>

        {/* Average Hold Time */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Hold Time</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {formatDuration(stats.avgHoldTime)}
          </div>
        </div>

        {/* Sharpe Ratio */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Sharpe Ratio</div>
          <div className={`text-lg font-semibold ${
            (stats.sharpeRatio || 0) >= 1
              ? 'text-green-600 dark:text-green-400'
              : (stats.sharpeRatio || 0) >= 0
              ? 'text-yellow-600 dark:text-yellow-400'
              : 'text-red-600 dark:text-red-400'
          }`}>
            {stats.sharpeRatio !== undefined ? stats.sharpeRatio.toFixed(2) : 'N/A'}
          </div>
        </div>

        {/* Max Drawdown */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Max Drawdown</div>
          <div className="text-lg font-semibold text-red-600 dark:text-red-400">
            {stats.maxDrawdown !== undefined ? `${formatNumber(stats.maxDrawdown)} SOL` : 'N/A'}
          </div>
        </div>

        {/* Win Streak */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Best Streak</div>
          <div className="text-lg font-semibold text-green-600 dark:text-green-400">
            {stats.maxConsecutiveWins || 0} wins
          </div>
        </div>
      </div>

      {/* Warning for low sample size */}
      {stats.totalTrades > 0 && stats.totalTrades < 10 && (
        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-xs text-yellow-800 dark:text-yellow-200">
            ⚠️ <strong>Limited Data:</strong> Statistics are based on {stats.totalTrades} trade{stats.totalTrades !== 1 ? 's' : ''}. 
            More trades are needed for reliable metrics.
          </p>
        </div>
      )}

      {/* Recommendations */}
      {stats.totalTrades >= 10 && (
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-xs text-blue-800 dark:text-blue-200">
            {stats.winRate >= 50 && stats.profitFactor >= 1.5 ? (
              <>✅ <strong>Good Performance:</strong> Strategy shows positive results. Consider increasing position sizes.</>
            ) : stats.winRate >= 40 && stats.profitFactor >= 1.0 ? (
              <>⚠️ <strong>Moderate Performance:</strong> Strategy is profitable but can be improved. Review filter settings.</>
            ) : (
              <>❌ <strong>Poor Performance:</strong> Strategy needs adjustment. Review filters and risk management settings.</>
            )}
          </p>
        </div>
      )}
    </div>
  )
}
