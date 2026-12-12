interface TradingPanelProps {
  trades: any[]
  mode: 'paper' | 'live'
}

export default function TradingPanel({ trades, mode }: TradingPanelProps) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">📊 Active Positions</h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {trades.length} / 5 positions
        </span>
      </div>

      {trades.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <div className="text-4xl mb-2">📭</div>
          <div>No active positions</div>
          <div className="text-xs mt-1">
            Scan for tokens to start trading
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {trades.map((trade: any) => (
            <TradeCard key={trade.id} trade={trade} mode={mode} />
          ))}
        </div>
      )}
    </div>
  )
}

function TradeCard({ trade, mode }: { trade: any; mode: 'paper' | 'live' }) {
  const currentPnL = 0 // Would calculate from current price
  const currentPnLPercent = 0

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
      <div className="flex items-start justify-between">
        {/* Trade Info */}
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {trade.tokenAddress.slice(0, 8)}...
            </h3>
            <span className="badge badge-info text-xs">
              {trade.type.toUpperCase()}
            </span>
            {mode === 'paper' && (
              <span className="badge badge-warning text-xs">PAPER</span>
            )}
          </div>

          {/* Entry Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                Entry Price
              </div>
              <div className="font-medium">
                ${trade.entryPrice.toFixed(8)}
              </div>
            </div>
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                Amount
              </div>
              <div className="font-medium">{trade.entryAmount} SOL</div>
            </div>
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                Stop Loss
              </div>
              <div className="font-medium text-red-600 dark:text-red-400">
                ${trade.stopLossPrice?.toFixed(8) || '-'}
              </div>
            </div>
            <div>
              <div className="text-gray-500 dark:text-gray-400 text-xs">
                Take Profit
              </div>
              <div className="font-medium text-green-600 dark:text-green-400">
                ${trade.takeProfitPrice?.toFixed(8) || '-'}
              </div>
            </div>
          </div>

          {/* Current P&L (placeholder) */}
          <div className="flex items-center space-x-4 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400">P&L: </span>
              <span
                className={`font-semibold ${
                  currentPnL >= 0
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {currentPnL >= 0 ? '+' : ''}
                {currentPnL.toFixed(6)} SOL ({currentPnLPercent >= 0 ? '+' : ''}
                {currentPnLPercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button className="btn btn-danger text-sm ml-4">Sell</button>
      </div>
    </div>
  )
}
