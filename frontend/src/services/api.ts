import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const client = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
})

export const api = {
  // Config
  getConfig: async () => {
    const { data } = await client.get('/config')
    return data
  },

  // Wallet
  getWallet: async () => {
    const { data } = await client.get('/wallet')
    return data
  },

  // Trading
  buyToken: async (tokenAddress: string, amount: number, strategyName?: string) => {
    const { data } = await client.post('/trade/buy', {
      tokenAddress,
      amount,
      strategyName,
    })
    return data
  },

  sellToken: async (tradeId: string, currentPrice: number, reason?: string) => {
    const { data } = await client.post('/trade/sell', {
      tradeId,
      currentPrice,
      reason,
    })
    return data
  },

  getOpenTrades: async () => {
    const { data } = await client.get('/trades/open')
    return data
  },

  // Scanner
  scan: async () => {
    const { data } = await client.get('/scan')
    return data
  },

  getFilters: async () => {
    const { data } = await client.get('/filters')
    return data
  },

  updateFilters: async (filters: any[]) => {
    const { data } = await client.put('/filters', { filters })
    return data
  },

  // Analytics
  getAnalytics: async () => {
    const { data } = await client.get('/analytics')
    return data
  },

  getClosedTrades: async (limit: number = 50, offset: number = 0) => {
    const { data } = await client.get(`/trades/closed?limit=${limit}&offset=${offset}`)
    return data
  },

  // Token price
  getTokenPrice: async (address: string) => {
    const { data } = await client.get(`/token/${address}`)
    return data
  },

  // Health
  health: async () => {
    const { data } = await client.get('/health')
    return data
  },
}
