import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Shield } from 'lucide-react'

export default function AuditTrail() {
  const [executions, setExecutions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadExecutions() }, [])

  async function loadExecutions() {
    const { data, error } = await supabase
      .from('calculation_executions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) console.error(error)
    setExecutions(data || [])
    setLoading(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Audit Trail</h1>

      {loading ? (
        <div className="text-neutral-500">Loading...</div>
      ) : executions.length === 0 ? (
        <div className="bg-gcia-card border border-gcia-border rounded-xl p-12 text-center">
          <Shield size={48} className="text-neutral-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-neutral-300 mb-2">No Calculations Recorded Yet</h2>
          <p className="text-sm text-neutral-500 max-w-md mx-auto">
            Executions will appear here as the Calculation Rules Engine processes calculations.
            Every calculation produces an immutable audit trail following SOX 404 principles —
            proving the chain of custody for every number.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-4 max-w-lg mx-auto">
            <div className="bg-gcia-dark rounded-lg p-3 text-center">
              <div className="text-xs text-neutral-500">Rule Check</div>
              <div className="text-sm text-neutral-400 mt-1">PASS / FAIL</div>
            </div>
            <div className="bg-gcia-dark rounded-lg p-3 text-center">
              <div className="text-xs text-neutral-500">Formula Check</div>
              <div className="text-sm text-neutral-400 mt-1">PASS / FAIL</div>
            </div>
            <div className="bg-gcia-dark rounded-lg p-3 text-center">
              <div className="text-xs text-neutral-500">Cross-Ref Check</div>
              <div className="text-sm text-neutral-400 mt-1">PASS / FAIL</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gcia-card border border-gcia-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gcia-sidebar">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Date</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Type</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Juris.</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Year</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Rule ✓</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Formula ✓</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-neutral-500 uppercase">X-Ref ✓</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Conf</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-neutral-500 uppercase">ms</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gcia-border">
                {executions.map((ex) => (
                  <tr key={ex.execution_id} className="hover:bg-gcia-hover transition-colors">
                    <td className="px-3 py-3 text-sm text-neutral-400">{new Date(ex.created_at).toLocaleString()}</td>
                    <td className="px-3 py-3 text-sm font-mono text-gcia-green">{ex.calculation_type}</td>
                    <td className="px-3 py-3 text-sm text-neutral-400">{ex.jurisdiction}</td>
                    <td className="px-3 py-3 text-sm text-neutral-400">{ex.tax_year || '—'}</td>
                    <td className="px-3 py-3 text-center">
                      <span className={`text-xs ${ex.audit_rule_check === 'PASS' ? 'text-green-400' : 'text-red-400'}`}>
                        {ex.audit_rule_check}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={`text-xs ${ex.audit_formula_check === 'PASS' ? 'text-green-400' : 'text-red-400'}`}>
                        {ex.audit_formula_check}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={`text-xs ${ex.audit_cross_ref_check === 'PASS' ? 'text-green-400' : 'text-red-400'}`}>
                        {ex.audit_cross_ref_check}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-sm text-neutral-400">{ex.overall_confidence}%</td>
                    <td className="px-3 py-3 text-sm text-neutral-500">{ex.execution_ms || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
