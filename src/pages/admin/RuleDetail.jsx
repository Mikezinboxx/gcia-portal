import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ArrowLeft, ExternalLink, CheckCircle, XCircle } from 'lucide-react'

export default function RuleDetail() {
  const { ruleId } = useParams()
  const navigate = useNavigate()
  const [rule, setRule] = useState(null)
  const [changes, setChanges] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRule()
  }, [ruleId])

  async function loadRule() {
    const [{ data: ruleData }, { data: changeData }] = await Promise.all([
      supabase.from('calculation_rules').select('*').eq('rule_id', ruleId).single(),
      supabase.from('rule_change_log').select('*').eq('rule_id', ruleId).order('changed_at', { ascending: false }),
    ])
    setRule(ruleData)
    setChanges(changeData || [])
    setLoading(false)
  }

  if (loading) return <div className="text-neutral-500">Loading rule...</div>
  if (!rule) return <div className="text-red-400">Rule not found.</div>

  const fields = [
    { label: 'Rule ID', value: rule.rule_id, mono: true },
    { label: 'Rule Code', value: rule.rule_code, mono: true },
    { label: 'Vertical', value: rule.vertical, badge: true },
    { label: 'Jurisdiction', value: rule.jurisdiction },
    { label: 'Regulation Act', value: rule.regulation_act || '—' },
    { label: 'Regulation Section', value: rule.regulation_section || '—' },
    { label: 'Effective From', value: rule.effective_from },
    { label: 'Effective To', value: rule.effective_to || 'Current (active)' },
    { label: 'Version', value: rule.version },
    { label: 'Confidence', value: `${rule.confidence}%` },
    { label: 'Active', value: rule.is_active ? 'Yes' : 'No' },
    { label: 'Data Source', value: rule.data_source },
    { label: 'Created By', value: rule.created_by },
    { label: 'Created At', value: new Date(rule.created_at).toLocaleString() },
  ]

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/admin/rules')} className="text-neutral-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white font-mono">{rule.rule_code}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs bg-gcia-green/10 text-gcia-green px-2 py-0.5 rounded">{rule.vertical}</span>
            <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">{rule.jurisdiction}</span>
            <span className={`text-xs px-2 py-0.5 rounded ${rule.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
              {rule.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Details */}
        <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Rule Details</h2>
          <div className="space-y-3">
            {fields.map(({ label, value, mono, badge }) => (
              <div key={label} className="flex justify-between items-start text-sm">
                <span className="text-neutral-500 w-36 shrink-0">{label}</span>
                {badge ? (
                  <span className="text-xs bg-gcia-green/10 text-gcia-green px-2 py-0.5 rounded">{value}</span>
                ) : (
                  <span className={`text-neutral-300 text-right ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
                )}
              </div>
            ))}
          </div>

          {rule.regulation_url && (
            <a
              href={rule.regulation_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-sm text-gcia-green hover:underline"
            >
              View Legislation <ExternalLink size={14} />
            </a>
          )}
        </div>

        {/* Description + Formula + Parameters */}
        <div className="space-y-4">
          <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-2">Description</h2>
            <p className="text-sm text-neutral-400">{rule.description}</p>
          </div>

          <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-2">Formula</h2>
            <pre className="text-sm text-gcia-green bg-gcia-dark rounded-lg p-3 overflow-x-auto font-mono">{rule.formula}</pre>
          </div>

          <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-white mb-2">Parameters</h2>
            <pre className="text-sm text-amber-300 bg-gcia-dark rounded-lg p-3 overflow-x-auto font-mono">
              {JSON.stringify(rule.parameters, null, 2)}
            </pre>
          </div>
        </div>
      </div>

      {/* Change History */}
      <div className="mt-6 bg-gcia-card border border-gcia-border rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Change History</h2>
        {changes.length === 0 ? (
          <p className="text-sm text-neutral-500">No changes recorded for this rule.</p>
        ) : (
          <div className="space-y-3">
            {changes.map((c) => (
              <div key={c.change_id} className="flex items-start gap-3 text-sm border-b border-gcia-border pb-3 last:border-0">
                <span className={`px-2 py-0.5 rounded text-xs font-medium shrink-0 ${
                  c.change_type === 'CREATE' ? 'bg-green-500/10 text-green-400' :
                  c.change_type === 'SUPERSEDE' ? 'bg-blue-500/10 text-blue-400' :
                  c.change_type === 'DEPRECATE' ? 'bg-red-500/10 text-red-400' :
                  'bg-amber-500/10 text-amber-400'
                }`}>
                  {c.change_type}
                </span>
                <div className="flex-1">
                  <div className="text-neutral-300">{c.reason}</div>
                  <div className="text-neutral-500 text-xs mt-1">
                    {c.changed_by} · {new Date(c.changed_at).toLocaleString()}
                    {c.verified_by && (
                      <span className="ml-2 text-green-400">✓ Verified by {c.verified_by}</span>
                    )}
                  </div>
                </div>
                <div className="shrink-0">
                  {c.test_suite_passed !== null && (
                    c.test_suite_passed
                      ? <CheckCircle size={16} className="text-green-400" />
                      : <XCircle size={16} className="text-red-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
