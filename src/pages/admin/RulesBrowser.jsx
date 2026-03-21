import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 25

export default function RulesBrowser() {
  const [rules, setRules] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [verticals, setVerticals] = useState([])
  const [filters, setFilters] = useState({ vertical: '', jurisdiction: '', active: 'all', search: '' })
  const [sortCol, setSortCol] = useState('vertical')
  const [sortAsc, setSortAsc] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadVerticals()
  }, [])

  useEffect(() => {
    loadRules()
  }, [page, filters, sortCol, sortAsc])

  async function loadVerticals() {
    const { data } = await supabase.from('calculation_rules').select('vertical')
    const unique = [...new Set((data || []).map(r => r.vertical))].sort()
    setVerticals(unique)
  }

  async function loadRules() {
    setLoading(true)
    let query = supabase
      .from('calculation_rules')
      .select('*', { count: 'exact' })
      .order(sortCol, { ascending: sortAsc })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    if (filters.vertical) query = query.eq('vertical', filters.vertical)
    if (filters.jurisdiction) query = query.eq('jurisdiction', filters.jurisdiction)
    if (filters.active === 'active') query = query.eq('is_active', true)
    if (filters.active === 'inactive') query = query.eq('is_active', false)
    if (filters.search) {
      query = query.or(`rule_code.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
    }

    const { data, count, error } = await query
    if (error) console.error(error)
    setRules(data || [])
    setTotal(count || 0)
    setLoading(false)
  }

  function handleSort(col) {
    if (sortCol === col) {
      setSortAsc(!sortAsc)
    } else {
      setSortCol(col)
      setSortAsc(true)
    }
    setPage(0)
  }

  function SortHeader({ col, children }) {
    return (
      <th
        className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
        onClick={() => handleSort(col)}
      >
        <span className="flex items-center gap-1">
          {children}
          {sortCol === col && <span>{sortAsc ? '↑' : '↓'}</span>}
        </span>
      </th>
    )
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Rules Browser</h1>
        <span className="text-sm text-neutral-500">{total} rules</span>
      </div>

      {/* Filters */}
      <div className="bg-gcia-card border border-gcia-border rounded-xl p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            placeholder="Search rule code or description..."
            value={filters.search}
            onChange={(e) => { setFilters(f => ({ ...f, search: e.target.value })); setPage(0) }}
            className="w-full bg-gcia-dark border border-gcia-border rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-gcia-green"
          />
        </div>
        <select
          value={filters.vertical}
          onChange={(e) => { setFilters(f => ({ ...f, vertical: e.target.value })); setPage(0) }}
          className="bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gcia-green"
        >
          <option value="">All Verticals</option>
          {verticals.map(v => <option key={v} value={v}>{v}</option>)}
        </select>
        <select
          value={filters.jurisdiction}
          onChange={(e) => { setFilters(f => ({ ...f, jurisdiction: e.target.value })); setPage(0) }}
          className="bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gcia-green"
        >
          <option value="">All Jurisdictions</option>
          <option value="IE">Ireland</option>
          <option value="GB">UK</option>
          <option value="AU">Australia</option>
          <option value="CA">Canada</option>
          <option value="US">USA</option>
        </select>
        <select
          value={filters.active}
          onChange={(e) => { setFilters(f => ({ ...f, active: e.target.value })); setPage(0) }}
          className="bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gcia-green"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-gcia-card border border-gcia-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gcia-sidebar">
              <tr>
                <SortHeader col="rule_code">Rule Code</SortHeader>
                <SortHeader col="vertical">Vertical</SortHeader>
                <SortHeader col="jurisdiction">Juris.</SortHeader>
                <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Description</th>
                <SortHeader col="effective_from">From</SortHeader>
                <SortHeader col="effective_to">To</SortHeader>
                <SortHeader col="version">Ver</SortHeader>
                <SortHeader col="confidence">Conf</SortHeader>
                <SortHeader col="is_active">Active</SortHeader>
              </tr>
            </thead>
            <tbody className="divide-y divide-gcia-border">
              {loading ? (
                <tr><td colSpan="9" className="px-3 py-8 text-center text-neutral-500">Loading...</td></tr>
              ) : rules.length === 0 ? (
                <tr><td colSpan="9" className="px-3 py-8 text-center text-neutral-500">No rules found.</td></tr>
              ) : (
                rules.map((rule) => (
                  <tr
                    key={rule.rule_id}
                    className="hover:bg-gcia-hover cursor-pointer transition-colors"
                    onClick={() => navigate(`/admin/rules/${rule.rule_id}`)}
                  >
                    <td className="px-3 py-3 text-sm font-mono text-gcia-green whitespace-nowrap">{rule.rule_code}</td>
                    <td className="px-3 py-3">
                      <span className="text-xs bg-gcia-dark px-2 py-0.5 rounded text-neutral-300">{rule.vertical}</span>
                    </td>
                    <td className="px-3 py-3 text-sm text-neutral-400">{rule.jurisdiction}</td>
                    <td className="px-3 py-3 text-sm text-neutral-400 max-w-xs truncate">{rule.description}</td>
                    <td className="px-3 py-3 text-sm text-neutral-400 whitespace-nowrap">{rule.effective_from}</td>
                    <td className="px-3 py-3 text-sm whitespace-nowrap">
                      {rule.effective_to ? (
                        <span className="text-neutral-400">{rule.effective_to}</span>
                      ) : (
                        <span className="text-gcia-green text-xs font-medium">Current</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-sm text-neutral-400 text-center">{rule.version}</td>
                    <td className="px-3 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                        rule.confidence >= 90 ? 'bg-green-500/10 text-green-400' :
                        rule.confidence >= 70 ? 'bg-amber-500/10 text-amber-400' :
                        'bg-red-500/10 text-red-400'
                      }`}>
                        {rule.confidence}%
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={`w-2 h-2 rounded-full inline-block ${rule.is_active ? 'bg-green-400' : 'bg-red-400'}`} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gcia-border">
            <span className="text-sm text-neutral-500">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-1.5 rounded-lg bg-gcia-dark border border-gcia-border text-neutral-400 hover:text-white disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="p-1.5 rounded-lg bg-gcia-dark border border-gcia-border text-neutral-400 hover:text-white disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
