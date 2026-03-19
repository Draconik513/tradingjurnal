import { useState, useEffect } from 'react'

const STORAGE_KEY = 'trading_journal_trades'

export function useTrades() {
  const [trades, setTrades] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trades))
  }, [trades])

  const addTrade = (trade) => {
    const newTrade = { ...trade, id: Date.now() }
    setTrades(prev => [newTrade, ...prev])
  }

  const deleteTrade = (id) => {
    setTrades(prev => prev.filter(t => t.id !== id))
  }

  return { trades, addTrade, deleteTrade }
}
