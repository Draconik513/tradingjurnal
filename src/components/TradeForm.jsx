import { useState } from 'react'

const REASONS = [
  'SnD M1+M5+SR+Trend',
  'SnD M30+M5+M1 Bersamaan',
  'Pantulan ke-2 SnD M30',
  'SBR Valid (SnD M5+M1)',
  'Breakout - Pullback - Entry',
  'Support + Resistance',
  'FOMO',
  'Revenge Trade',
  'Lainnya',
]
const EMOTIONS = ['Confident', 'Fear', 'Greed', 'FOMO', 'Neutral', 'Revenge']

const SYARAT = [
  { id: 'snd_m1_m5_sr_trend', label: 'Ada SnD M1 + M5 + Resistance/Support yang membalikkan arah + Trend mendukung' },
  { id: 'snd_m30_m5_m1', label: 'Ada kondisi M30 + M5 + M1 membuat SnD secara bersamaan' },
  { id: 'pantulan_m30', label: 'Ada pantulan yang terlihat pada SnD M30 (pantulan ke-2 valid)' },
  { id: 'sholat_no_coli', label: '✅ Sudah sholat & tidak coli sebelum trading hari ini' },
  { id: 'trend_check', label: 'SnD M5+M1 bersamaan — tidak di area SNR & mengikuti trend' },
  { id: 'sbr_valid', label: 'SBR Valid: Support mantul karena SnD M5 + M1' },
]

const initSyarat = Object.fromEntries(SYARAT.map(s => [s.id, false]))
const init = {
  pair: 'XAUUSD', lot: '', entry: '', exit: '', profit: '',
  reason: 'SnD M1+M5+SR+Trend', emotion: 'Confident',
  date: new Date().toISOString().split('T')[0], note: ''
}

export default function TradeForm({ onSubmit, todayProfit = 0 }) {
  const [data, setData] = useState(init)
  const [errors, setErrors] = useState({})
  const [syarat, setSyarat] = useState(initSyarat)

  const set = (e) => setData(d => ({ ...d, [e.target.name]: e.target.value }))
  const toggleSyarat = (id) => setSyarat(s => ({ ...s, [id]: !s[id] }))
  const syaratTerpenuhi = Object.values(syarat).filter(Boolean).length

  const MODAL = 10
  const TARGET_MIN = 20
  const TARGET_MAX = 25
  const currentBalance = MODAL + todayProfit
  const targetReached = currentBalance >= TARGET_MIN

  const validate = () => {
    const e = {}
    if (!data.lot || isNaN(data.lot)) e.lot = 'Lot harus angka'
    if (!data.entry || isNaN(data.entry)) e.entry = 'Entry harus angka'
    if (!data.exit || isNaN(data.exit)) e.exit = 'Exit harus angka'
    if (!data.profit || isNaN(data.profit)) e.profit = 'Profit/Loss harus angka'
    return e
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSubmit({ ...data, lot: +data.lot, entry: +data.entry, exit: +data.exit, profit: +data.profit, syaratTerpenuhi })
    setData(init)
    setSyarat(initSyarat)
    setErrors({})
  }

  const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500 transition-colors"
  const labelClass = "block text-gray-400 text-xs mb-1"

  return (
    <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-5">

      {/* Daily Limit Banner */}
      {targetReached ? (
        <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">🛑</span>
          <div>
            <p className="text-red-400 font-bold">STOP TRADING HARI INI!</p>
            <p className="text-red-300/70 text-sm">
              Balance hari ini sudah <span className="text-red-400 font-semibold">${currentBalance.toFixed(2)}</span> — target ${TARGET_MIN}–${TARGET_MAX} sudah tercapai. Jangan serakah!
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-xs">Progress Hari Ini</span>
            <span className="text-white text-xs font-semibold">${currentBalance.toFixed(2)} / ${TARGET_MIN}–${TARGET_MAX}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${currentBalance >= TARGET_MIN ? 'bg-red-500' : currentBalance >= MODAL + (TARGET_MIN - MODAL) * 0.6 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${Math.min((currentBalance / TARGET_MAX) * 100, 100)}%` }}
            />
          </div>
          <p className="text-gray-500 text-xs mt-1.5">Modal: $10 → Target stop: $20–$25</p>
        </div>
      )}

      {/* Checklist Syarat */}
      <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 space-y-2">
        <div className="flex items-center justify-between mb-1">
          <p className="text-white text-sm font-semibold">📋 Checklist Syarat Trading</p>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-700 text-gray-400">
            {syaratTerpenuhi}/{SYARAT.length} terpenuhi
          </span>
        </div>
        {SYARAT.map(s => (
          <label key={s.id} className="flex items-start gap-3 cursor-pointer group" onClick={() => toggleSyarat(s.id)}>
            <div className={`mt-0.5 w-4 h-4 rounded flex-shrink-0 border-2 flex items-center justify-center transition-colors ${syarat[s.id] ? 'bg-violet-600 border-violet-600' : 'border-gray-600 group-hover:border-violet-500'}`}>
              {syarat[s.id] && (
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 8">
                  <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <span className={`text-xs leading-relaxed transition-colors ${syarat[s.id] ? 'text-gray-300' : 'text-gray-500'}`}>
              {s.label}
            </span>
          </label>
        ))}
        <p className="text-gray-600 text-xs mt-1 italic">Hanya sebagai catatan pribadi — tidak memblokir form</p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Pair</label>
          <input name="pair" value="XAUUSD" readOnly className={`${inputClass} cursor-not-allowed opacity-60`} />
        </div>
        <div>
          <label className={labelClass}>Tanggal</label>
          <input type="date" name="date" value={data.date} onChange={set} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Lot Size</label>
          <input name="lot" value={data.lot} onChange={set} placeholder="0.1" className={inputClass} />
          {errors.lot && <p className="text-red-400 text-xs mt-1">{errors.lot}</p>}
        </div>
        <div>
          <label className={labelClass}>Entry Price</label>
          <input name="entry" value={data.entry} onChange={set} placeholder="2300" className={inputClass} />
          {errors.entry && <p className="text-red-400 text-xs mt-1">{errors.entry}</p>}
        </div>
        <div>
          <label className={labelClass}>Exit Price</label>
          <input name="exit" value={data.exit} onChange={set} placeholder="2310" className={inputClass} />
          {errors.exit && <p className="text-red-400 text-xs mt-1">{errors.exit}</p>}
        </div>
        <div>
          <label className={labelClass}>Profit / Loss ($)</label>
          <input name="profit" value={data.profit} onChange={set} placeholder="2.5 atau -1.5" className={inputClass} />
          {errors.profit && <p className="text-red-400 text-xs mt-1">{errors.profit}</p>}
        </div>
        <div>
          <label className={labelClass}>Alasan Entry</label>
          <select name="reason" value={data.reason} onChange={set} className={inputClass}>
            {REASONS.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Emosi Trading</label>
          <select name="emotion" value={data.emotion} onChange={set} className={inputClass}>
            {EMOTIONS.map(em => <option key={em}>{em}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Catatan (opsional)</label>
        <textarea name="note" value={data.note} onChange={set} rows={2} placeholder="Analisa atau catatan tambahan..." className={`${inputClass} resize-none`} />
      </div>

      <button type="submit" className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 rounded-lg transition-colors">
        💾 Simpan Trade
      </button>
    </form>
  )
}
