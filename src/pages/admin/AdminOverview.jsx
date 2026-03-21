import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import StatsCard from '../../components/StatsCard'
import { BookOpen, CheckCircle, Layers, History, Shield, TrendingUp } from 'lucide-react'

export default function AdminOverview() {
  const [stats, setStats] = useState({})
  const [verticals, setVerticals] = useState([])
  const [recentChanges, setRecentChanges] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [
        { count: totalRules },
        { count: activeRules },
        { count: changeCount },
        { count: execCount },
        { data: verticalData },
        { data: changes },
      ] = await Promise.all([
        supabase.from('calculation_rules').select('*', { count: 'exact', head: true }),
        supabase.from('calculation_rules').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('rule_change_log').select('*', { count: 'exact', head: true }),
        supabase.from('calculation_executions').select('*', { count: 'exact', head: true }),
        supabase.from('calculation_rules').select('vertical'),
        supabase.from('rule_change_log').select('*, calculation_rules(rule_code, vertical)').order('changed_at', { ascending: false }).limit(10),
      ])

      // Count distinct verticals
      const uniqueVerticals = [...new Set((verticalData || []).map(r => r.vertical))]

      // Group by vertical for breakdown
      const vCounts = {}
      ;(verticalData || []).forEach(r => {
        vCounts[r.vertical] = (vCounts[r.vertical] || 0) + 1
      })
      const vList = Object.entries(vCounts)
        .map(([v, c]) => ({ vertical: v, count: c }))
        .sort((a, b) => b.count - a.count)

      setStats({
        totalRules: totalRules || 0,
        activeRules: activeRules || 0,
        verticalCount: uniqueVerticals.length,
        changeCount: changeCount || 0,
        execCount: execCount || 0,
      })
      setVerticals(vList)
      setRecentChanges(changes || [])
    } catch (err) {
      console.error('Error loading dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="text-neutral-500">Loading dashboard...</div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Overview</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatsCard label="Total Rules" value={stats.totalRules} icon={BookOpen} color="green" />
        <StatsCard label="Active Rules" value={stats.activeRules} icon={CheckCircle} color="blue" />
        <StatsCard label="Verticals" value={stats.verticalCount} icon={Layers} color="purple" />
        <StatsCard label="Change Log" value={stats.changeCount} icon={History} color="amber" />
        <StatsCard label="Executions" value={stats.execCount} icon={Shield} color="neutral" />
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rules by Vertical */}
        <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Rules by Vertical</h2>
          <div className="space-y-2">
            {verticals.map(({ vertical, count }) => (
              <div key={vertical} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-gcia-green/10 text-gcia-green px-2 py-0.5 rounded">{vertical}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-gcia-dark rounded-full h-2">
                    <div
                      className="bg-gcia-green h-2 rounded-full"
                      style={{ width: `${(count / stats.totalRules) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm text-neutral-400 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Changes */}
        <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Recent Changes</h2>
          <div className="space-y-3">
            {recentChanges.length === 0 ? (
              <p className="text-sm text-neutral-500">No changes recorded yet.</p>
            ) : (
              recentChanges.map((change) => (
                <div key={change.change_id} className="flex items-start gap-3 text-sm">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    change.change_type === 'CREATE' ? 'bg-green-500/10 text-green-400' :
                    change.change_type === 'SUPERSEDE' ? 'bg-blue-500/10 text-blue-400' :
                    change.change_type === 'DEPRECATE' ? 'bg-red-500/10 text-red-400' :
                    'bg-amber-500/10 text-amber-400'
                  }`}>
                    {change.change_type}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-neutral-300 truncate">
                      {change.calculation_rules?.rule_code || 'Unknown'}
                    </div>
                    <div className="text-neutral-500 text-xs truncate">{change.reason}</div>
                  </div>
                  <div className="text-xs text-neutral-600 whitespace-nowrap">
                    {new Date(change.changed_at).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
