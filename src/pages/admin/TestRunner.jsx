import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Play, CheckCircle, XCircle } from 'lucide-react'

const GROUND_TRUTH = {
  gross: 68275, status: 'single', prsi_class: 'A', year: 2026,
  expected: { paye: 14110, usc: 1581.07, prsi: 2731, net: 49852.93, rate: 26.98 }
}

export default function TestRunner() {
  const [inputs, setInputs] = useState({ gross: 68275, status: 'single', prsi_class: 'A', year: 2026 })
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)

  async function runCalculation() {
    setRunning(true)
    setResult(null)
    try {
      const { gross, status, year } = inputs
      const steps = []

      // 1. Get PAYE band
      const bandCode = status === 'single' ? 'PAYE_STANDARD_BAND_SINGLE'
        : status === 'single_parent' ? 'PAYE_STANDARD_BAND_SINGLE_PARENT'
        : status === 'married_one' ? 'PAYE_STANDARD_BAND_MARRIED_ONE'
        : 'PAYE_STANDARD_BAND_MARRIED_TWO'

      const { data: bandRule } = await supabase
        .from('calculation_rules')
        .select('*')
        .eq('rule_code', bandCode)
        .eq('jurisdiction', 'IE')
        .lte('effective_from', `${year}-12-31`)
        .eq('is_active', true)
        .order('effective_from', { ascending: false })
        .limit(1)
        .single()

      const band = bandRule?.parameters?.band || 46000
      const stdRate = bandRule?.parameters?.rate || 0.20
      const standardTax = Math.min(gross, band) * stdRate
      steps.push({ step: 'Standard Rate Tax', formula: `min(${gross}, ${band}) x ${stdRate}`, result: standardTax, rule: bandCode })

      // 2. Higher rate
      const { data: higherRule } = await supabase
        .from('calculation_rules')
        .select('*')
        .eq('rule_code', 'PAYE_HIGHER_RATE')
        .eq('jurisdiction', 'IE')
        .lte('effective_from', `${year}-12-31`)
        .eq('is_active', true)
        .order('effective_from', { ascending: false })
        .limit(1)
        .single()

      const higherRate = higherRule?.parameters?.rate || 0.40
      const higherTax = Math.max(0, gross - band) * higherRate
      steps.push({ step: 'Higher Rate Tax', formula: `max(0, ${gross} - ${band}) x ${higherRate}`, result: higherTax, rule: 'PAYE_HIGHER_RATE' })

      const grossTax = standardTax + higherTax
      steps.push({ step: 'Gross Tax', formula: `${standardTax.toFixed(2)} + ${higherTax.toFixed(2)}`, result: grossTax, rule: 'Sum' })

      // 3. Credits
      const creditCodes = status.includes('married') ? ['PERSONAL_MARRIED', 'EMPLOYEE'] : ['PERSONAL_SINGLE', 'EMPLOYEE']
      let totalCredits = 0
      for (const code of creditCodes) {
        const { data: creditRule } = await supabase
          .from('calculation_rules')
          .select('*')
          .eq('rule_code', 'CREDIT_' + code)
          .eq('jurisdiction', 'IE')
          .lte('effective_from', `${year}-12-31`)
          .eq('is_active', true)
          .order('effective_from', { ascending: false })
          .limit(1)
          .single()
        const amt = creditRule?.parameters?.amount || 0
        totalCredits += amt
        steps.push({ step: `Credit: ${code}`, formula: `Lookup CREDIT_${code}`, result: amt, rule: `CREDIT_${code}` })
      }

      const netPaye = Math.max(0, grossTax - totalCredits)
      steps.push({ step: 'Net PAYE', formula: `max(0, ${grossTax.toFixed(2)} - ${totalCredits.toFixed(2)})`, result: netPaye, rule: 'NET_PAY_DERIVATION' })

      // 4. USC
      const uscBands = ['USC_BAND1_RATE', 'USC_BAND2_RATE', 'USC_BAND3_RATE', 'USC_BAND4_RATE']
      let totalUSC = 0
      let prevCeiling = 0
      for (const bandName of uscBands) {
        const { data: uscRule } = await supabase
          .from('calculation_rules')
          .select('*')
          .eq('rule_code', bandName)
          .eq('jurisdiction', 'IE')
          .lte('effective_from', `${year}-12-31`)
          .eq('is_active', true)
          .order('effective_from', { ascending: false })
          .limit(1)
          .single()
        if (!uscRule) continue

        const ceiling = uscRule.parameters?.ceiling || Infinity
        const rate = uscRule.parameters?.rate || 0
        const prev = uscRule.parameters?.prev_ceiling || prevCeiling
        const taxableInBand = Math.max(0, Math.min(gross, ceiling) - prev)
        const uscAmt = taxableInBand * rate
        totalUSC += uscAmt
        prevCeiling = ceiling
        steps.push({ step: bandName, formula: `max(0, min(${gross}, ${ceiling}) - ${prev}) x ${rate}`, result: uscAmt, rule: bandName })
      }
      steps.push({ step: 'Total USC', formula: 'Sum of USC bands', result: totalUSC, rule: 'Sum' })

      // 5. PRSI
      const { data: prsiRule } = await supabase
        .from('calculation_rules')
        .select('*')
        .ilike('rule_code', `PRSI_CLASS_${inputs.prsi_class}%`)
        .eq('jurisdiction', 'IE')
        .lte('effective_from', `${year}-12-31`)
        .eq('is_active', true)
        .order('effective_from', { ascending: false })
        .limit(1)
        .single()

      const prsiRate = prsiRule?.parameters?.rate || 0.04
      const totalPRSI = gross * prsiRate
      steps.push({ step: 'PRSI', formula: `${gross} x ${prsiRate}`, result: totalPRSI, rule: prsiRule?.rule_code || 'PRSI_CLASS_A_EMPLOYEE' })

      // 6. Net Pay
      const netPay = gross - netPaye - totalUSC - totalPRSI
      const effectiveRate = ((netPaye + totalUSC + totalPRSI) / gross * 100)
      steps.push({ step: 'Net Pay', formula: `${gross} - ${netPaye.toFixed(2)} - ${totalUSC.toFixed(2)} - ${totalPRSI.toFixed(2)}`, result: netPay, rule: 'NET_PAY_DERIVATION' })

      // Ground truth check
      const isGroundTruth = inputs.gross === 68275 && inputs.status === 'single' && inputs.year === 2026
      const gt = isGroundTruth ? {
        paye: { expected: GROUND_TRUTH.expected.paye, actual: netPaye, pass: Math.abs(netPaye - GROUND_TRUTH.expected.paye) < 1 },
        usc: { expected: GROUND_TRUTH.expected.usc, actual: totalUSC, pass: Math.abs(totalUSC - GROUND_TRUTH.expected.usc) < 2 },
        prsi: { expected: GROUND_TRUTH.expected.prsi, actual: totalPRSI, pass: Math.abs(totalPRSI - GROUND_TRUTH.expected.prsi) < 1 },
        net: { expected: GROUND_TRUTH.expected.net, actual: netPay, pass: Math.abs(netPay - GROUND_TRUTH.expected.net) < 2 },
      } : null

      setResult({ steps, paye: netPaye, usc: totalUSC, prsi: totalPRSI, net: netPay, effectiveRate, groundTruth: gt })
    } catch (err) {
      console.error('Calculation error:', err)
      setResult({ error: err.message })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Test Runner</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Test Configuration</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Gross Annual Income</label>
              <input type="number" value={inputs.gross} onChange={e => setInputs(i => ({ ...i, gross: Number(e.target.value) }))}
                className="w-full bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gcia-green" />
            </div>
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Marital Status</label>
              <select value={inputs.status} onChange={e => setInputs(i => ({ ...i, status: e.target.value }))}
                className="w-full bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gcia-green">
                <option value="single">Single</option>
                <option value="single_parent">Single Parent</option>
                <option value="married_one">Married One Income</option>
                <option value="married_two">Married Two Incomes</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-neutral-400 mb-1">PRSI Class</label>
              <select value={inputs.prsi_class} onChange={e => setInputs(i => ({ ...i, prsi_class: e.target.value }))}
                className="w-full bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gcia-green">
                {['A', 'B', 'C', 'D', 'H', 'J', 'K', 'M', 'P', 'S'].map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Tax Year</label>
              <select value={inputs.year} onChange={e => setInputs(i => ({ ...i, year: Number(e.target.value) }))}
                className="w-full bg-gcia-dark border border-gcia-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gcia-green">
                {Array.from({ length: 23 }, (_, i) => 2026 - i).map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button onClick={runCalculation} disabled={running}
              className="w-full bg-gcia-green text-black font-semibold py-2.5 rounded-lg hover:bg-emerald-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              <Play size={16} />
              {running ? 'Calculating...' : 'Run Calculation'}
            </button>
          </div>
        </div>

        {/* Results */}
        <div>
          {result?.error ? (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 text-red-400">{result.error}</div>
          ) : result ? (
            <div className="space-y-4">
              {/* Summary */}
              <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
                <h2 className="text-sm font-semibold text-white mb-3">Result Summary</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gcia-dark rounded-lg p-3">
                    <div className="text-xs text-neutral-500">PAYE</div>
                    <div className="text-lg font-bold text-white">EUR {result.paye.toFixed(2)}</div>
                  </div>
                  <div className="bg-gcia-dark rounded-lg p-3">
                    <div className="text-xs text-neutral-500">USC</div>
                    <div className="text-lg font-bold text-white">EUR {result.usc.toFixed(2)}</div>
                  </div>
                  <div className="bg-gcia-dark rounded-lg p-3">
                    <div className="text-xs text-neutral-500">PRSI</div>
                    <div className="text-lg font-bold text-white">EUR {result.prsi.toFixed(2)}</div>
                  </div>
                  <div className="bg-gcia-dark rounded-lg p-3">
                    <div className="text-xs text-neutral-500">Net Pay</div>
                    <div className="text-lg font-bold text-gcia-green">EUR {result.net.toFixed(2)}</div>
                  </div>
                </div>
                <div className="mt-3 text-sm text-neutral-400">
                  Effective rate: <span className="text-white font-medium">{result.effectiveRate.toFixed(2)}%</span>
                </div>
              </div>

              {/* Ground Truth */}
              {result.groundTruth && (
                <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
                  <h2 className="text-sm font-semibold text-white mb-3">Ground Truth Verification</h2>
                  <div className="space-y-2">
                    {Object.entries(result.groundTruth).map(([key, { expected, actual, pass }]) => (
                      <div key={key} className="flex items-center justify-between text-sm">
                        <span className="text-neutral-400 uppercase">{key}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-neutral-500">Expected: {expected}</span>
                          <span className="text-white">Actual: {actual.toFixed(2)}</span>
                          {pass ? <CheckCircle size={16} className="text-green-400" /> : <XCircle size={16} className="text-red-400" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Steps */}
              <div className="bg-gcia-card border border-gcia-border rounded-xl p-5">
                <h2 className="text-sm font-semibold text-white mb-3">Calculation Steps</h2>
                <div className="space-y-2">
                  {result.steps.map((s, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-1 border-b border-gcia-border last:border-0">
                      <div>
                        <span className="text-neutral-300">{s.step}</span>
                        <span className="text-neutral-600 text-xs ml-2 font-mono">{s.formula}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-mono">{s.result.toFixed(2)}</span>
                        <span className="text-xs text-gcia-green font-mono">{s.rule}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gcia-card border border-gcia-border rounded-xl p-12 text-center">
              <Play size={48} className="text-neutral-600 mx-auto mb-4" />
              <p className="text-sm text-neutral-500">Configure inputs and click Run Calculation to test.</p>
              <p className="text-xs text-neutral-600 mt-2">Default values match the verified ground truth case.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
