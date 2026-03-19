import TradeTable from '../components/TradeTable'

export default function History({ trades, onDelete }) {
  const totalPnL = trades.reduce((s, t) => s + t.profit, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-white text-2xl font-bold">History Trading</h1>
          <p className="text-gray-500 text-sm">Semua catatan trade XAUUSD lo</p>
        </div>
        <div className="text-right">
          <p className="text-gray-500 text-xs">Total Net P&L</p>
          <p className={`text-xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
          </p>
        </div>
      </div>
      <TradeTable trades={trades} onDelete={onDelete} />
    </div>
  )
}
