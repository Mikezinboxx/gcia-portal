import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Search } from 'lucide-react'

export default function ChangeLog() {
  const [changes, setChanges] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ type: '', search: '' })

  useEffect(() => { loadChanges() }, [filter])

  async function loadChanges() {
    setLoading(true)
    let query = supabase
      .from('rule_change_log')
      .select('*, calculation_rules(rule_code, vertical)')
      .order('changed_at', { ascending: false })
      .limit(100)

    if (filter.type) query = query.eq('change_type', filter.type)

    const { data, error } = await query
    if (error) console.error(error)

    let filtered = data || []
    if (filter.search) {
      const s = filter.search.toLowerCase()
      filtered = filtered.filter(c =>
        c.calculation_rules?.rule_code?.toLowerCase().includes(s) ||
        c.reason?.toLowerCase().includes(s) ||
        c.changed_by?.toLowerCase().includes(s)
      )
    }

    setChanges(filtered)
    setLoading(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Change Log</h1>
        <span className="text-sm text-neutral-500">{changes.length} entries</span>
      </div>

      {/* Filters */}
      <div className="bg-gcia-card border border-gcia-border rounded-xl p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            placeholder="Search rule code, reason, or author..."
            value={filter.search}
            onChange={(e) => setFilter(f => ({ ...f, search: e.target.value }))}
            className="w-full bg-gcia-dark border border-gcia-border rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-gcia-green"
          />
        </div>
        <select
          value={filter.type}
          onChange={(e) => setFilter(f => ({ ...f, type: e.target.value }))}
          className="bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gcia-green"
        >
          <option value="">All Types</option>
          <option value="CREATE">CREATE</option>
          <option value="SUPERSEDE">SUPERSEDE</option>
          <option value="DEPRECATE">DEPRECATE</option>
          <option value="CORRECT">CORRECT</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-gcia-card border border-gcia-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gcia-sidebar">
              <tr>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Date</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Rule</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Vertical</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Type</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Reason</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">By</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Verified</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Tests</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gcia-border">
              {loading ? (
                <tr><td colSpan="8" className="px-3 py-8 text-center text-neutral-500">Loading...</td></tr>
              ) : changes.length === 0 ? (
                <tr><td colSpan="8" className="px-3 py-8 text-center text-neutral-500">No changes found.</td></tr>
              ) : (
                changes.map((c) => (
                  <tr key={c.change_id} className="hover:bg-gcia-hover transition-colors">
                    <td className="px-3 py-3 text-sm text-neutral-400 whitespace-nowrap">
                      {new Date(c.changed_at).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3 text-sm font-mono text-gcia-green whitespace-nowrap">
                      {c.calculation_rules?.rule_code || '—'}
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-xs bg-gcia-dark px-2 py-0.5 rounded text-neutral-300">
                        {c.calculation_rules?.vertical || '—'}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        c.change_type === 'CREATE' ? 'bg-green-500/10 text-green-400' :
                        c.change_type === 'SUPERSEDE' ? 'bg-blue-500/10 text-blue-400' :
                        c.change_type === 'DEPRECATE' ? 'bg-red-500/10 text-red-400' :
                        'bg-amber-500/10 text-amber-400'
                      }`}>
                        {c.change_type}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-sm text-neutral-400 max-w-xs truncate">{c.reason}</td>
                    <td className="px-3 py-3 text-sm text-neutral-400 whitespace-nowrap">{c.changed_by}</td>
                    <td className="px-3 py-3 text-center">
                      {c.verified_by ? (
                        <span className="text-green-400 text-xs">✓</span>
                      ) : (
                        <span className="text-neutral-600 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {c.test_suite_passed !== null ? (
                        <span className={`text-xs ${c.test_suite_passed ? 'text-green-400' : 'text-red-400'}`}>
                          {c.test_suite_passed ? '✓' : '✗'} {c.test_count}
                        </span>
                      ) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
