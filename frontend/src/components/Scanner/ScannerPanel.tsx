'use client'

import { useState, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'
import { useWebSocket } from '@/hooks/useWebSocket'

export default function ScannerPanel() {
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [scanResults, setScanResults] = useState<any[]>([])

  // Manual scan query
  const { data: manualScan, isLoading, refetch } = useQuery({
    queryKey: ['scan'],
    queryFn: api.scan,
    enabled: false, // Only fetch on manual trigger
  })

  // WebSocket callback (memoized to prevent reconnections)
  const handleWebSocketMessage = useCallback((message: any) => {
    if (message.type === 'scan_result') {
      setScanResults(message.data)
    }
  }, [])

  // WebSocket for real-time updates
  useWebSocket(handleWebSocketMessage)

  const handleManualScan = () => {
    refetch()
  }

  // Auto-refresh setup
  const handleAutoRefreshToggle = (checked: boolean) => {
    setAutoRefresh(checked)
    if (checked) {
      // Trigger initial scan when enabling
      refetch()
    }
  }

  const displayResults = autoRefresh ? scanResults : manualScan?.data?.results || []

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">🔍 Token Scanner</h2>
        
        <div className="flex items-center space-x-3">
          {/* Auto Refresh Toggle */}
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => handleAutoRefreshToggle(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Auto Refresh (3s)
            </span>
          </label>

          {/* Manual Scan Button */}
          <button
            onClick={handleManualScan}
            disabled={isLoading || autoRefresh}
            className="btn btn-primary text-sm"
          >
            {isLoading ? (
              <>
                <div className="spinner mr-2"></div>
                Scanning...
              </>
            ) : (
              'Scan Now'
            )}
          </button>
        </div>
      </div>

      {/* Results Summary */}
      {manualScan?.data && !autoRefresh && (
        <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Scanned: <strong>{manualScan.data.total}</strong> tokens
            </span>
            <span className="text-gray-600 dark:text-gray-400">
              Matched: <strong className="text-green-600">{manualScan.data.matched}</strong> tokens
            </span>
          </div>
        </div>
      )}

      {/* Scan Results */}
      <div className="space-y-3">
        {displayResults.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            {autoRefresh
              ? 'Waiting for matching tokens...'
              : 'Click "Scan Now" to find tokens'}
          </div>
        ) : (
          displayResults.slice(0, 5).map((result: any, idx: number) => (
            <TokenResult key={idx} result={result} />
          ))
        )}
      </div>
    </div>
  )
}

function TokenResult({ result }: { result: any }) {
  const token = result.token

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Token Name & Symbol */}
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {token.symbol}
            </h3>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {token.name}
            </span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                Market Cap
              </div>
              <div className="font-medium">
                ${(token.marketCapUsd / 1000).toFixed(1)}k
              </div>
            </div>
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                Liquidity
              </div>
              <div className="font-medium">
                ${(token.liquidityUsd / 1000).toFixed(1)}k
              </div>
            </div>
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                5m Change
              </div>
              <div
                className={`font-medium ${
                  token.priceChange5m >= 0
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {token.priceChange5m >= 0 ? '+' : ''}
                {token.priceChange5m?.toFixed(1) || 0}%
              </div>
            </div>
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                Safety Score
              </div>
              <div className="font-medium text-primary-600">
                {result.safetyScore.toFixed(0)}/100
              </div>
            </div>
          </div>

          {/* Matched Filters */}
          <div className="mt-2 flex flex-wrap gap-1">
            {result.matchedFilters.map((filter: string, idx: number) => (
              <span
                key={idx}
                className="text-xs px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded"
              >
                {filter}
              </span>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <button className="btn btn-success text-sm ml-4">
          Buy
        </button>
      </div>
    </div>
  )
}
