export default function StatsCard({ label, value, icon: Icon, color = 'green' }) {
  const colors = {
    green: 'text-gcia-green bg-gcia-green/10',
    blue: 'text-blue-400 bg-blue-400/10',
    amber: 'text-amber-400 bg-amber-400/10',
    purple: 'text-purple-400 bg-purple-400/10',
    red: 'text-red-400 bg-red-400/10',
    neutral: 'text-neutral-400 bg-neutral-400/10',
  }

  return (
    <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-neutral-500 uppercase tracking-wide">{label}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors[color]}`}>
            <Icon size={16} />
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  )
}
