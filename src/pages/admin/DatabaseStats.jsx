import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Database, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

const TABLES = [
  { name: 'calculation_rules', category: 'CRE Engine' },
  { name: 'calculation_executions', category: 'CRE Engine' },
  { name: 'rule_change_log', category: 'CRE Engine' },
  { name: 'tax_paye_bands', category: 'Tax Data' },
  { name: 'tax_usc_rates', category: 'Tax Data' },
  { name: 'tax_prsi_rates', category: 'Tax Data' },
  { name: 'tax_credits', category: 'Tax Data' },
  { name: 'income_tax_bands', category: 'Tax Data' },
  { name: 'tax_flat_rate_expenses', category: 'Tax Data' },
  { name: 'benefits_master', category: 'Benefits' },
  { name: 'encyclopedia_schemes', category: 'Benefits' },
  { name: 'budget_changes', category: 'Regulatory' },
  { name: 'regulatory_alerts', category: 'Regulatory' },
  { name: 'api_keys', category: 'API' },
  { name: 'api_usage_log', category: 'API' },
]

export default function DatabaseStats() {
  const [stats, setStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadStats() }, [])

  async function loadStats() {
    const results = []
    for (const table of TABLES) {
      try {
        const { count, error } = await supabase
          .from(table.name)
          .select('*', { count: 'exact', head: true })
        results.push({
          ...table,
          count: error ? null : count,
          status: error ? 'error' : count > 0 ? 'healthy' : 'empty',
          error: error?.message,
        })
      } catch (err) {
        results.push({ ...table, count: null, status: 'error', error: err.message })
      }
    }
    setStats(results)
    setLoading(false)
  }

  const totalRows = stats.reduce((sum, s) => sum + (s.count || 0), 0)
  const healthyCount = stats.filter(s => s.status === 'healthy').length
  const categories = [...new Set(stats.map(s => s.category))]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Database Stats</h1>
        <div className="flex items-center gap-4 text-sm text-neutral-400">
          <span>{stats.length} tables</span>
          <span>{totalRows.toLocaleString()} total rows</span>
          <span>{healthyCount} healthy</span>
        </div>
      </div>

      {loading ? (
        <div className="text-neutral-500">Loading table statistics...</div>
      ) : (
        <div className="space-y-6">
          {categories.map(cat => (
            <div key={cat}>
              <h2 className="text-sm font-semibold text-neutral-400 mb-3 uppercase tracking-wide">{cat}</h2>
              <div className="bg-gcia-card border border-gcia-border rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gcia-sidebar">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Table</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">Rows</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gcia-border">
                    {stats.filter(s => s.category === cat).map(s => (
                      <tr key={s.name} className="hover:bg-gcia-hover transition-colors">
                        <td className="px-4 py-3 text-sm font-mono text-neutral-300">{s.name}</td>
                        <td className="px-4 py-3 text-sm text-right text-white font-medium">
                          {s.count !== null ? s.count.toLocaleString() : '—'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {s.status === 'healthy' ? (
                            <CheckCircle size={16} className="text-green-400 inline" />
                          ) : s.status === 'empty' ? (
                            <AlertCircle size={16} className="text-amber-400 inline" />
                          ) : (
                            <XCircle size={16} className="text-red-400 inline" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
