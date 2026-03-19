export default function DashboardCard({ title, value, sub, color = 'violet', icon }) {
  const colors = {
    violet: 'border-violet-500 bg-violet-500/10',
    green: 'border-green-500 bg-green-500/10',
    red: 'border-red-500 bg-red-500/10',
    yellow: 'border-yellow-500 bg-yellow-500/10',
    blue: 'border-blue-500 bg-blue-500/10',
  }
  const textColors = {
    violet: 'text-violet-400',
    green: 'text-green-400',
    red: 'text-red-400',
    yellow: 'text-yellow-400',
    blue: 'text-blue-400',
  }

  return (
    <div className={`rounded-xl border ${colors[color]} p-5 flex flex-col gap-1`}>
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-sm">{title}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <div className={`text-2xl font-bold ${textColors[color]}`}>{value}</div>
      {sub && <div className="text-gray-500 text-xs">{sub}</div>}
    </div>
  )
}
