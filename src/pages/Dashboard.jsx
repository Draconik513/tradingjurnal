import { useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, CartesianGrid, ReferenceLine
} from 'recharts'
import DashboardCard from '../components/DashboardCard'

const MODAL = 10
const TARGET_MIN = 20
const TARGET_MAX = 25

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      <p className={`text-lg font-bold ${val >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {val >= 0 ? '+' : ''}${val.toFixed(2)}
      </p>
    </div>
  )
}

const CustomAreaTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      <p className="text-violet-400 text-lg font-bold">${val.toFixed(2)}</p>
      <p className="text-gray-500 text-xs">{val >= MODAL ? `+$${(val - MODAL).toFixed(2)} dari modal` : `-$${(MODAL - val).toFixed(2)} dari modal`}</p>
    </div>
  )
}

export default function Dashboard({ trades }) {
  const today = new Date().toISOString().split('T')[0]

  const stats = useMemo(() => {
    const total = trades.length
    const wins = trades.filter(t => t.profit > 0).length
    const totalProfit = trades.reduce((s, t) => s + (t.profit > 0 ? t.profit : 0), 0)
    const totalLoss = trades.reduce((s, t) => s + (t.profit < 0 ? t.profit : 0), 0)
    const winrate = total ? ((wins / total) * 100).toFixed(1) : 0
    const todayProfit = trades.filter(t => t.date === today).reduce((s, t) => s + t.profit, 0)
    const netPnL = trades.reduce((s, t) => s + t.profit, 0)
    const currentBalance = MODAL + todayProfit
    return { total, wins, totalProfit, totalLoss, winrate, todayProfit, netPnL, currentBalance }
  }, [trades, today])

  const dailyData = useMemo(() => {
    const map = {}
    trades.forEach(t => { map[t.date] = (map[t.date] || 0) + t.profit })
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, profit]) => ({ date: date.slice(5), profit: +profit.toFixed(2) }))
  }, [trades])

  const balanceData = useMemo(() => {
    let balance = MODAL
    return [
      { date: 'Start', balance: MODAL },
      ...dailyData.map(d => {
        balance += d.profit
        return { date: d.date, balance: +balance.toFixed(2) }
      })
    ]
  }, [dailyData])

  const targetReached = stats.currentBalance >= TARGET_MIN
  const progressPct = Math.min((stats.currentBalance / TARGET_MAX) * 100, 100)
  const progressColor = stats.currentBalance >= TARGET_MIN ? 'bg-red-500' : stats.currentBalance >= MODAL + (TARGET_MIN - MODAL) * 0.5 ? 'bg-yellow-500' : 'bg-green-500'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 text-sm">Overview performa trading XAUUSD lo</p>
      </div>

      {/* Daily Limit Alert */}
      {targetReached && (
        <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">🛑</span>
          <div>
            <p className="text-red-400 font-bold">STOP TRADING HARI INI!</p>
            <p className="text-red-300/70 text-sm">
              Balance hari ini <span className="text-red-400 font-semibold">${stats.currentBalance.toFixed(2)}</span> — target ${TARGET_MIN}–${TARGET_MAX} sudah tercapai. Istirahat & syukuri!
            </p>
          </div>
        </div>
      )}

      {/* Daily Progress */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white font-semibold">💰 Progress Hari Ini</p>
            <p className="text-gray-500 text-xs mt-0.5">Modal $10 → Target stop $20–$25</p>
          </div>
          <div className="text-right">
            <p className={`text-3xl font-bold ${stats.currentBalance >= TARGET_MIN ? 'text-red-400' : 'text-green-400'}`}>
              ${stats.currentBalance.toFixed(2)}
            </p>
            <p className={`text-xs mt-0.5 ${stats.todayProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {stats.todayProfit >= 0 ? '▲' : '▼'} {stats.todayProfit >= 0 ? '+' : ''}${stats.todayProfit.toFixed(2)} hari ini
            </p>
          </div>
        </div>
        <div className="relative w-full bg-gray-800 rounded-full h-4 overflow-hidden">
          <div className={`h-4 rounded-full transition-all duration-700 ${progressColor}`} style={{ width: `${progressPct}%` }} />
          {/* marker $10 */}
          <div className="absolute top-0 h-4 w-0.5 bg-yellow-500/60" style={{ left: `${(MODAL / TARGET_MAX) * 100}%` }} />
          {/* marker $20 */}
          <div className="absolute top-0 h-4 w-0.5 bg-green-500/60" style={{ left: `${(TARGET_MIN / TARGET_MAX) * 100}%` }} />
        </div>
        <div className="flex justify-between text-xs mt-2">
          <span className="text-gray-600">$0</span>
          <span className="text-yellow-600/80">$10 modal</span>
          <span className="text-green-600/80">$20 stop</span>
          <span className="text-red-600/80">$25 max</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <DashboardCard title="Net P&L" value={`$${stats.netPnL >= 0 ? '+' : ''}${stats.netPnL.toFixed(2)}`} icon="💰" color={stats.netPnL >= 0 ? 'green' : 'red'} />
        <DashboardCard title="Total Profit" value={`$${stats.totalProfit.toFixed(2)}`} icon="📈" color="green" />
        <DashboardCard title="Total Loss" value={`$${stats.totalLoss.toFixed(2)}`} icon="📉" color="red" />
        <DashboardCard title="Winrate" value={`${stats.winrate}%`} icon="🎯" color="violet" sub={`${stats.wins}/${stats.total} trade`} />
        <DashboardCard title="Total Trade" value={stats.total} icon="📊" color="blue" />
      </div>

      {/* Charts */}
      {trades.length >= 2 ? (
        <div className="space-y-6">

          {/* Balance Growth — full width */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-white font-semibold text-base">📈 Growth Balance</p>
                <p className="text-gray-500 text-xs mt-0.5">Perkembangan balance dari modal awal $10</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-gray-500"><span className="w-3 h-0.5 bg-violet-500 inline-block rounded" /> Balance</span>
                <span className="flex items-center gap-1.5 text-gray-500"><span className="w-3 h-0.5 bg-green-500/50 inline-block rounded border-dashed" /> Target $20</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={balanceData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} dx={-8} tickFormatter={v => `$${v}`} />
                <Tooltip content={<CustomAreaTooltip />} />
                <ReferenceLine y={TARGET_MIN} stroke="#22c55e" strokeDasharray="4 4" strokeOpacity={0.4} />
                <ReferenceLine y={MODAL} stroke="#eab308" strokeDasharray="4 4" strokeOpacity={0.3} />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  fill="url(#balGrad)"
                  dot={{ fill: '#8b5cf6', r: 4, strokeWidth: 2, stroke: '#1f2937' }}
                  activeDot={{ r: 6, fill: '#a78bfa', stroke: '#1f2937', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Profit per Hari — full width */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-white font-semibold text-base">📊 Profit / Loss per Hari</p>
                <p className="text-gray-500 text-xs mt-0.5">Hasil trading harian lo</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-gray-500"><span className="w-3 h-3 bg-green-500 inline-block rounded-sm" /> Profit</span>
                <span className="flex items-center gap-1.5 text-gray-500"><span className="w-3 h-3 bg-red-500 inline-block rounded-sm" /> Loss</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} dx={-8} tickFormatter={v => `$${v}`} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <ReferenceLine y={0} stroke="#374151" strokeWidth={1} />
                <Bar dataKey="profit" radius={[6, 6, 0, 0]}>
                  {dailyData.map((d, i) => (
                    <Cell
                      key={i}
                      fill={d.profit >= 0 ? '#22c55e' : '#ef4444'}
                      fillOpacity={0.85}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-14 text-center">
          <p className="text-5xl mb-4">📊</p>
          <p className="text-gray-400 font-medium">Tambah minimal 2 trade untuk lihat grafik</p>
          <p className="text-gray-600 text-sm mt-1">Data akan muncul otomatis setelah lo input trade</p>
        </div>
      )}
    </div>
  )
}
