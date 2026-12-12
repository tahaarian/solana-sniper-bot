interface WalletCardProps {
  wallet: any
  mode: 'paper' | 'live'
}

export default function WalletCard({ wallet, mode }: WalletCardProps) {
  if (!wallet) {
    return (
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">💼 Wallet</h2>
        <div className="animate-pulse space-y-3">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">💼 Wallet</h2>
        {mode === 'paper' && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            (Simulated)
          </span>
        )}
      </div>

      <div className="space-y-4">
        {/* SOL Balance */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              SOL Balance
            </span>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {wallet.sol.toFixed(4)} SOL
            </span>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 text-right mt-1">
            ≈ ${wallet.totalValueUsd.toFixed(2)} USD
          </div>
        </div>

        {/* Paper Trading Stats */}
        {mode === 'paper' && wallet.totalPnL !== undefined && (
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Total P&L
              </span>
              <span
                className={`text-lg font-semibold ${
                  wallet.totalPnL >= 0
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {wallet.totalPnL >= 0 ? '+' : ''}
                {wallet.totalPnL.toFixed(6)} SOL
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ROI
              </span>
              <span
                className={`text-sm font-medium ${
                  wallet.totalPnLPercent >= 0
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {wallet.totalPnLPercent >= 0 ? '+' : ''}
                {wallet.totalPnLPercent.toFixed(2)}%
              </span>
            </div>
          </div>
        )}

        {/* Token Holdings */}
        {wallet.tokens && wallet.tokens.length > 0 && (
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium mb-2">Token Holdings</h3>
            <div className="space-y-2">
              {wallet.tokens.map((token: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-gray-600 dark:text-gray-400">
                    {token.symbol}
                  </span>
                  <span className="font-medium">
                    {token.amount.toFixed(2)} (${token.valueUsd.toFixed(2)})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
