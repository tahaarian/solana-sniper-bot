interface DashboardHeaderProps {
  mode: 'paper' | 'live'
}

export default function DashboardHeader({ mode }: DashboardHeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              🎯 SolScout
            </h1>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Solana Memecoin Sniper Bot
            </span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Trading Mode Badge */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                Mode:
              </span>
              {mode === 'paper' ? (
                <span className="badge badge-info">
                  💰 Paper Trading
                </span>
              ) : (
                <span className="badge badge-warning">
                  ⚠️ LIVE Trading
                </span>
              )}
            </div>

            {/* Connection Status */}
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600 dark:text-gray-300">
                Connected
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
