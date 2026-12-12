'use client'

import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'
import DashboardHeader from '@/components/common/DashboardHeader'
import WalletCard from '@/components/Wallet/WalletCard'
import ScannerPanel from '@/components/Scanner/ScannerPanel'
import TradingPanel from '@/components/Trading/TradingPanel'
import PerformanceCard from '@/components/Analytics/PerformanceCard'
import ManualTradeForm from '@/components/Trading/ManualTradeForm'
import FilterSettings from '@/components/Filters/FilterSettings'
import TradeHistory from '@/components/Trading/TradeHistory'
import PnLChart from '@/components/Analytics/PnLChart'

export default function Home() {
  const [mode, setMode] = useState<'paper' | 'live'>('paper')

  const { data: config } = useQuery({
    queryKey: ['config'],
    queryFn: api.getConfig,
  })

  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: api.getWallet,
    refetchInterval: 5000,
  })

  const { data: openTrades } = useQuery({
    queryKey: ['trades', 'open'],
    queryFn: api.getOpenTrades,
    refetchInterval: 3000,
  })

  useEffect(() => {
    if (config?.data?.mode) {
      setMode(config.data.mode)
    }
  }, [config])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardHeader mode={mode} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2 cols wide */}
          <div className="lg:col-span-2 space-y-6">
            <ScannerPanel />
            <TradingPanel trades={openTrades?.data || []} mode={mode} />
            <TradeHistory />
          </div>

          {/* Right Column - 1 col wide */}
          <div className="space-y-6">
            <WalletCard wallet={wallet?.data} mode={mode} />
            <ManualTradeForm />
            <PerformanceCard mode={mode} />
          </div>
        </div>

        {/* Full Width Sections */}
        <div className="mt-6 space-y-6">
          <PnLChart />
          <FilterSettings />
        </div>
      </main>
    </div>
  )
}
