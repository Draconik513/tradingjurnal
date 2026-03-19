import { useNavigate } from 'react-router-dom'
import TradeForm from '../components/TradeForm'

export default function AddTrade({ onAdd, trades }) {
  const navigate = useNavigate()

  const today = new Date().toISOString().split('T')[0]
  const todayProfit = trades
    .filter(t => t.date === today)
    .reduce((s, t) => s + t.profit, 0)

  const handleSubmit = (trade) => {
    onAdd(trade)
    navigate('/history')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Tambah Trade</h1>
        <p className="text-gray-500 text-sm">Catat trade baru lo dengan detail</p>
      </div>
      <TradeForm onSubmit={handleSubmit} todayProfit={todayProfit} />
    </div>
  )
}
