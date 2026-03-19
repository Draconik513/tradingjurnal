import { useState } from 'react'

export default function TradeTable({ trades, onDelete }) {
  const [filter, setFilter] = useState({ type: 'all', pair: 'all', search: '' })

  const filtered = trades.filter(t => {
    if (filter.type === 'profit' && t.profit <= 0) return false
    if (filter.type === 'loss' && t.profit >= 0) return false
    if (filter.pair !== 'all' && t.pair !== filter.pair) return false
    if (filter.search && !t.pair.toLowerCase().includes(filter.search.toLowerCase()) && !t.reason.toLowerCase().includes(filter.search.toLowerCase())) return false
    return true
  })

  const pairs = [...new Set(trades.map(t => t.pair))]

  const selectClass = "bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-gray-300 text-sm focus:outline-none focus:border-violet-500"

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input
          placeholder="🔍 Cari pair / alasan..."
          value={filter.search}
          onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-gray-300 text-sm focus:outline-none focus:border-violet-500 w-52"
        />
        <select value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))} className={selectClass}>
          <option value="all">Semua</option>
          <option value="profit">Profit</option>
          <option value="loss">Loss</option>
        </select>
        <select value={filter.pair} onChange={e => setFilter(f => ({ ...f, pair: e.target.value }))} className={selectClass}>
          <option value="all">Semua Pair</option>
          {pairs.map(p => <option key={p}>{p}</option>)}
        </select>
        <span className="text-gray-500 text-sm self-center">{filtered.length} trade</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-800/50 text-gray-400 text-left">
              {['Tanggal', 'Pair', 'Lot', 'Entry', 'Exit', 'P/L', 'Alasan', 'Emosi', ''].map(h => (
                <th key={h} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="text-center text-gray-500 py-8">Belum ada data trade</td></tr>
            )}
            {filtered.map(t => (
              <tr key={t.id} className="border-t border-gray-800 hover:bg-gray-800/30 transition-colors">
                <td className="px-4 py-3 text-gray-400">{t.date}</td>
                <td className="px-4 py-3 text-white font-medium">{t.pair}</td>
                <td className="px-4 py-3 text-gray-300">{t.lot}</td>
                <td className="px-4 py-3 text-gray-300">{t.entry}</td>
                <td className="px-4 py-3 text-gray-300">{t.exit}</td>
                <td className={`px-4 py-3 font-semibold ${t.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {t.profit >= 0 ? '+' : ''}{t.profit}
                </td>
                <td className="px-4 py-3">
                  <span className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded text-xs">{t.reason}</span>
                </td>
                <td className="px-4 py-3">
                  <EmotionBadge emotion={t.emotion} />
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => onDelete(t.id)} className="text-gray-600 hover:text-red-400 transition-colors text-xs">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function EmotionBadge({ emotion }) {
  const map = {
    Confident: 'bg-green-500/20 text-green-400',
    Fear: 'bg-blue-500/20 text-blue-400',
    Greed: 'bg-yellow-500/20 text-yellow-400',
    FOMO: 'bg-red-500/20 text-red-400',
    Neutral: 'bg-gray-500/20 text-gray-400',
    Revenge: 'bg-orange-500/20 text-orange-400',
  }
  return <span className={`px-2 py-0.5 rounded text-xs ${map[emotion] || map.Neutral}`}>{emotion}</span>
}
