import { useMemo } from 'react'

export default function Evaluate({ trades }) {
  const analysis = useMemo(() => {
    if (!trades.length) return null

    // Reason stats
    const reasonMap = {}
    trades.forEach(t => {
      if (!reasonMap[t.reason]) reasonMap[t.reason] = { win: 0, loss: 0, pnl: 0, totalLoss: 0 }
      reasonMap[t.reason].pnl += t.profit
      if (t.profit > 0) reasonMap[t.reason].win++
      else { reasonMap[t.reason].loss++; reasonMap[t.reason].totalLoss += t.profit }
    })
    const reasons = Object.entries(reasonMap).map(([reason, s]) => ({ reason, ...s, total: s.win + s.loss }))
    const bestReason = [...reasons].sort((a, b) => b.pnl - a.pnl)[0]
    const worstReason = [...reasons].filter(r => r.loss > 0).sort((a, b) => b.loss - a.loss)[0] ?? null

    // Day stats
    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const dayMap = {}
    trades.forEach(t => {
      const day = dayNames[new Date(t.date).getDay()]
      if (!dayMap[day]) dayMap[day] = { pnl: 0, count: 0 }
      dayMap[day].pnl += t.profit
      dayMap[day].count++
    })
    const days = Object.entries(dayMap).map(([day, s]) => ({ day, ...s }))
    const bestDay = [...days].sort((a, b) => b.pnl - a.pnl)[0]
    const worstDay = [...days].filter(d => d.pnl < 0).sort((a, b) => a.pnl - b.pnl)[0] ?? null

    // Emotion stats
    const emotionMap = {}
    trades.forEach(t => {
      if (!emotionMap[t.emotion]) emotionMap[t.emotion] = { win: 0, loss: 0, pnl: 0 }
      emotionMap[t.emotion].pnl += t.profit
      if (t.profit > 0) emotionMap[t.emotion].win++
      else emotionMap[t.emotion].loss++
    })
    const emotions = Object.entries(emotionMap).map(([emotion, s]) => ({ emotion, ...s, total: s.win + s.loss }))

    // Loss streak
    const sorted = [...trades].sort((a, b) => a.date.localeCompare(b.date))
    let streak = 0, maxStreak = 0
    sorted.forEach(t => {
      if (t.profit < 0) { streak++; maxStreak = Math.max(maxStreak, streak) }
      else streak = 0
    })

    // FOMO analysis
    const fomoTrades = trades.filter(t => t.reason === 'FOMO' || t.emotion === 'FOMO')
    const fomoLoss = fomoTrades.filter(t => t.profit < 0).length
    const fomoLossPct = fomoTrades.length ? ((fomoLoss / fomoTrades.length) * 100).toFixed(0) : 0

    // Daily limit breaches (traded after reaching $20 balance)
    const MODAL = 10, TARGET = 20
    const byDate = {}
    sorted.forEach(t => {
      if (!byDate[t.date]) byDate[t.date] = []
      byDate[t.date].push(t)
    })
    let overtradeCount = 0
    Object.values(byDate).forEach(dayTrades => {
      let running = MODAL
      dayTrades.forEach(t => {
        if (running >= TARGET) overtradeCount++
        running += t.profit
      })
    })

    return { bestReason, worstReason, bestDay, worstDay, emotions, reasons, maxStreak, fomoLossPct, fomoTrades: fomoTrades.length, overtradeCount }
  }, [trades])

  if (!trades.length) return (
    <div className="text-center py-20">
      <p className="text-4xl mb-3">🧠</p>
      <p className="text-gray-400">Belum ada data untuk dianalisa</p>
    </div>
  )

  const { bestReason, worstReason, bestDay, worstDay, emotions, reasons, maxStreak, fomoLossPct, fomoTrades, overtradeCount } = analysis

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Evaluasi Otomatis</h1>
        <p className="text-gray-500 text-sm">Analisa pola trading XAUUSD lo</p>
      </div>

      {/* Warnings */}
      <div className="space-y-3">
        {maxStreak >= 3 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="text-red-400 font-semibold">Loss Streak {maxStreak}x pernah terjadi!</p>
              <p className="text-red-300/70 text-sm">Lo pernah loss {maxStreak} kali berturut-turut. Evaluasi strategi lo.</p>
            </div>
          </div>
        )}
        {fomoTrades > 0 && Number(fomoLossPct) >= 50 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl">🧠</span>
            <div>
              <p className="text-yellow-400 font-semibold">{fomoLossPct}% trade FOMO berakhir loss</p>
              <p className="text-yellow-300/70 text-sm">Dari {fomoTrades} trade FOMO, mayoritas rugi. Kontrol emosi!</p>
            </div>
          </div>
        )}
        {overtradeCount > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl">🛑</span>
            <div>
              <p className="text-orange-400 font-semibold">{overtradeCount}x trading melebihi target harian!</p>
              <p className="text-orange-300/70 text-sm">Lo pernah trading setelah balance mencapai $20. Disiplin stop trading!</p>
            </div>
          </div>
        )}
      </div>

      {/* Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InsightCard icon="✅" title="Alasan Entry Terbaik" color="green">
          <p className="text-green-400 text-xl font-bold">{bestReason?.reason}</p>
          <p className="text-gray-400 text-sm">{bestReason?.win}W / {bestReason?.loss}L — <span className="text-green-400">${bestReason?.pnl?.toFixed(2)}</span></p>
        </InsightCard>

        <InsightCard icon="❌" title="Alasan Entry Paling Sering Loss" color="red">
          {worstReason
            ? <>
                <p className="text-red-400 text-xl font-bold">{worstReason.reason}</p>
                <p className="text-gray-400 text-sm">{worstReason.win}W / {worstReason.loss}L — total loss: <span className="text-red-400">${worstReason.totalLoss?.toFixed(2)}</span></p>
              </>
            : <p className="text-green-400 text-sm font-semibold">🎉 Belum ada loss sama sekali!</p>
          }
        </InsightCard>

        <InsightCard icon="📅" title="Hari Paling Profitable" color="blue">
          <p className="text-blue-400 text-xl font-bold">{bestDay?.day}</p>
          <p className="text-gray-400 text-sm">{bestDay?.count} trade — <span className="text-blue-400">${bestDay?.pnl?.toFixed(2)}</span></p>
        </InsightCard>

        <InsightCard icon="📉" title="Hari Paling Banyak Loss" color="red">
          {worstDay
            ? <><p className="text-red-400 text-xl font-bold">{worstDay.day}</p><p className="text-gray-400 text-sm">{worstDay.count} trade — <span className="text-red-400">${worstDay.pnl?.toFixed(2)}</span></p></>
            : <p className="text-green-400 text-sm font-semibold">🎉 Semua hari profit!</p>
          }
        </InsightCard>
      </div>

      {/* Emotion Analysis */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
        <h2 className="text-white font-semibold mb-4">🧠 Analisa Emosi Trading</h2>
        <div className="space-y-3">
          {[...emotions].sort((a, b) => b.total - a.total).map(e => {
            const wr = e.total ? Math.round((e.win / e.total) * 100) : 0
            return (
              <div key={e.emotion} className="flex items-center gap-4">
                <span className="text-gray-300 w-24 text-sm shrink-0">{e.emotion}</span>
                <div className="flex-1 bg-gray-800 rounded-full h-2">
                  <div className={`h-2 rounded-full ${e.pnl >= 0 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${wr}%` }} />
                </div>
                <span className="text-gray-400 text-xs w-24 text-right shrink-0">{wr}% WR ({e.total}x)</span>
                <span className={`text-xs w-16 text-right font-medium shrink-0 ${e.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${e.pnl?.toFixed(2)}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Reason Analysis */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
        <h2 className="text-white font-semibold mb-4">📊 Performa per Alasan Entry</h2>
        <div className="space-y-3">
          {[...reasons].sort((a, b) => b.pnl - a.pnl).map(r => {
            const wr = r.total ? Math.round((r.win / r.total) * 100) : 0
            return (
              <div key={r.reason} className="flex items-center gap-4">
                <span className="text-gray-300 w-44 text-sm shrink-0 truncate">{r.reason}</span>
                <div className="flex-1 bg-gray-800 rounded-full h-2">
                  <div className={`h-2 rounded-full ${r.pnl >= 0 ? 'bg-violet-500' : 'bg-red-500'}`} style={{ width: `${wr}%` }} />
                </div>
                <span className="text-gray-400 text-xs w-24 text-right shrink-0">{wr}% WR ({r.total}x)</span>
                <span className={`text-xs w-16 text-right font-medium shrink-0 ${r.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${r.pnl?.toFixed(2)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function InsightCard({ icon, title, color, children }) {
  const borders = { green: 'border-green-500/30', red: 'border-red-500/30', violet: 'border-violet-500/30', blue: 'border-blue-500/30' }
  return (
    <div className={`bg-gray-900 rounded-xl border ${borders[color]} p-5`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{icon}</span>
        <span className="text-gray-400 text-sm">{title}</span>
      </div>
      {children}
    </div>
  )
}
