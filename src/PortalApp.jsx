import { useState, useEffect, useRef } from "react";

const BASE = "https://rjqilzsnqvocfnjyxbfb.supabase.co/functions/v1";

// ─── Data ───────────────────────────────────────────
const ENDPOINTS = [
  { method: "POST", path: "/tax/calculate", fn: "gcia-tax-calculate", tag: "Tax", desc: "Gross-to-net with PAYE, USC, PRSI breakdown", tier: "Explorer+" },
  { method: "POST", path: "/tax/verify", fn: "gcia-tax-verify", tag: "Tax", desc: "Compare payslip vs calculated values", tier: "Explorer+" },
  { method: "GET", path: "/tax/rates", fn: "gcia-tax-rates", tag: "Tax", desc: "Historical rate tables 2004-2026", tier: "Explorer+" },
  { method: "GET", path: "/benefits/search", fn: "gcia-benefits-search", tag: "Benefits", desc: "Search 348 government schemes", tier: "Explorer+" },
  { method: "POST", path: "/benefits/eligibility", fn: "gcia-benefits-eligibility", tag: "Benefits", desc: "Check eligibility with profile", tier: "Explorer+" },
  { method: "GET", path: "/benefits/life-event", fn: "gcia-benefits-life-event", tag: "Benefits", desc: "Cascading benefits for 15 life events", tier: "Explorer+" },
  { method: "GET", path: "/fre/lookup", fn: "gcia-fre-lookup", tag: "Utility", desc: "112 Flat Rate Expenses with tax savings", tier: "Explorer+" },
  { method: "GET", path: "/county/thresholds", fn: "gcia-county-thresholds", tag: "Utility", desc: "HAP limits, medical card by county", tier: "Explorer+" },
  { method: "GET", path: "/budget/changes", fn: "gcia-budget-changes", tag: "Utility", desc: "Budget 2026 changes with impact", tier: "Explorer+" },
  { method: "POST", path: "/tax/batch", fn: "gcia-tax-batch", tag: "Enterprise", desc: "Process up to 1,000 employees", tier: "Growth+" },
  { method: "POST", path: "/webhooks", fn: "gcia-webhooks", tag: "Enterprise", desc: "Rate change notifications", tier: "Growth+" },
  { method: "GET", path: "/health", fn: "gcia-health", tag: "System", desc: "Health check (no auth)", tier: "Public" },
];

const TIERS = [
  { name: "Explorer", price: "Free", calls: "500/mo", jurisdictions: "IE", features: ["Tax Calculate/Verify/Rates", "Benefits Search/Eligibility", "FRE + County + Budget", "Community support"], cta: "Get Free Key", highlight: false },
  { name: "Startup", price: "€99", calls: "5,000/mo", jurisdictions: "IE + UK", features: ["Everything in Explorer", "Historical rates 2004-2026", "Priority support", "99.5% SLA"], cta: "Start Trial", highlight: false },
  { name: "Growth", price: "€399", calls: "25,000/mo", jurisdictions: "All", features: ["Everything in Startup", "Batch processing (1K employees)", "Webhook subscriptions", "Analytics dashboard", "99.9% SLA"], cta: "Start Trial", highlight: true },
  { name: "Business", price: "€999", calls: "100,000/mo", jurisdictions: "All", features: ["Everything in Growth", "Advanced analytics", "Dedicated support", "Custom integrations", "99.95% SLA"], cta: "Contact Sales", highlight: false },
  { name: "Enterprise", price: "Custom", calls: "Unlimited", jurisdictions: "All", features: ["Everything in Business", "Dedicated instance", "On-premise option", "Custom SLA", "24/7 phone support"], cta: "Contact Sales", highlight: false },
];

const EXAMPLES = {
  typescript: `import { GCIAClient } from 'gcia-sdk';

const gcia = new GCIAClient('gcia_live_your_key');

// Calculate tax for €55K salary
const tax = await gcia.tax.calculate({
  gross_annual: 55000,
  pay_frequency: 'monthly',
  marital_status: 'single',
  pension_percent: 5,
});

console.log(\`Net pay: €\${tax.data.net_pay}\`);
// → Net pay: €41,167.18

// What benefits when having a baby?
const baby = await gcia.benefits.lifeEvent('BABY');
console.log(\`\${baby.data.summary.total_benefits} benefits triggered\`);
// → 31 benefits triggered, €87,780 est. annual value`,

  python: `from gcia import GCIAClient

gcia = GCIAClient("gcia_live_your_key")

# Calculate tax for €55K salary
tax = gcia.tax.calculate(
    gross_annual=55000,
    pay_frequency="monthly",
    marital_status="single",
    pension_percent=5,
)

print(f"Net pay: €{tax['data']['net_pay']:,.2f}")
# → Net pay: €41,167.18

# What benefits when having a baby?
baby = gcia.benefits.life_event("BABY")
print(f"{baby['data']['summary']['total_benefits']} benefits triggered")
# → 31 benefits triggered, €87,780 est. annual value`,

  curl: `# Calculate tax
curl -X POST ${BASE}/gcia-tax-calculate \\
  -H "Authorization: Bearer gcia_live_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "jurisdiction": "IE",
    "tax_year": 2026,
    "gross_annual": 55000,
    "pay_frequency": "monthly",
    "marital_status": "single",
    "pension_percent": 5
  }'

# Search benefits
curl "${BASE}/gcia-benefits-search?category=Housing&limit=5" \\
  -H "Authorization: Bearer gcia_live_your_key"`,
};

const PLAYGROUND_PRESETS = [
  { label: "Tax: €55K Single", method: "POST", fn: "gcia-tax-calculate", body: { jurisdiction: "IE", tax_year: 2026, gross_annual: 55000, pay_frequency: "monthly", marital_status: "single", pension_percent: 5 } },
  { label: "Tax: €85K Married", method: "POST", fn: "gcia-tax-calculate", body: { jurisdiction: "IE", tax_year: 2026, gross_annual: 85000, pay_frequency: "monthly", marital_status: "married_two", pension_percent: 10 } },
  { label: "Rates 2026", method: "GET", fn: "gcia-tax-rates?jurisdiction=IE&year=2026", body: null },
  { label: "Benefits: Housing", method: "GET", fn: "gcia-benefits-search?category=Housing&limit=5", body: null },
  { label: "Life: Baby", method: "GET", fn: "gcia-benefits-life-event?event=BABY", body: null },
  { label: "Life: Job Loss", method: "GET", fn: "gcia-benefits-life-event?event=REDUNDANCY", body: null },
  { label: "FRE: Nurses", method: "GET", fn: "gcia-fre-lookup?occupation=nurse", body: null },
  { label: "County: Dublin", method: "GET", fn: "gcia-county-thresholds?county=Dublin", body: null },
  { label: "Budget 2026", method: "GET", fn: "gcia-budget-changes?year=2026", body: null },
  { label: "Eligibility Check", method: "POST", fn: "gcia-benefits-eligibility", body: { benefit_code: "DSP-UE-001", profile: { age: 35, employment_status: "unemployed", prsi_contributions: 200, income: 0 } } },
];

// ─── Components ─────────────────────────────────────

function MethodBadge({ method }) {
  const colors = { GET: "#22c55e", POST: "#3b82f6", DELETE: "#ef4444", PUT: "#f59e0b" };
  return <span style={{ background: colors[method] || "#888", color: "#fff", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700, fontFamily: "monospace", letterSpacing: 1 }}>{method}</span>;
}

function Nav({ page, setPage }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "docs", label: "API Reference" },
    { id: "playground", label: "Playground" },
    { id: "pricing", label: "Pricing" },
    { id: "dashboard", label: "Dashboard" },
  ];
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(8,8,12,0.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid #1a1a2e", padding: "0 32px", display: "flex", alignItems: "center", height: 56 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 40, cursor: "pointer" }} onClick={() => setPage("home")}>
        <div style={{ width: 28, height: 28, borderRadius: 6, background: "linear-gradient(135deg, #4ade80, #06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 14, color: "#000" }}>G</div>
        <span style={{ fontWeight: 700, fontSize: 16, color: "#fff", letterSpacing: -0.5 }}>GCIA</span>
        <span style={{ fontSize: 10, color: "#4ade80", background: "#4ade8018", padding: "2px 6px", borderRadius: 10, fontWeight: 600 }}>v1.0</span>
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        {links.map(l => (
          <button key={l.id} onClick={() => setPage(l.id)} style={{ background: page === l.id ? "#4ade8020" : "transparent", border: "none", color: page === l.id ? "#4ade80" : "#888", padding: "8px 14px", borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all .15s" }}>{l.label}</button>
        ))}
      </div>
    </nav>
  );
}

// ─── Home Page ──────────────────────────────────────

function HomePage({ setPage }) {
  const [lang, setLang] = useState("typescript");
  return (
    <div>
      {/* Hero */}
      <section style={{ padding: "80px 32px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, #4ade8012 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "inline-block", background: "#4ade8015", border: "1px solid #4ade8030", borderRadius: 20, padding: "4px 16px", fontSize: 12, color: "#4ade80", fontWeight: 600, marginBottom: 24 }}>Powered by 23 years of Irish tax data</div>
          <h1 style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.1, margin: "0 auto 16px", maxWidth: 700, letterSpacing: -2, background: "linear-gradient(135deg, #fff 30%, #4ade80)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Every tax rate. Every benefit. One API call.</h1>
          <p style={{ fontSize: 18, color: "#888", maxWidth: 560, margin: "0 auto 40px", lineHeight: 1.6 }}>The Global Compliance Intelligence API gives you programmatic access to Irish tax calculations, 348 government benefits, and historical rate data from 2004-2026.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button onClick={() => setPage("playground")} style={{ background: "#4ade80", color: "#000", border: "none", padding: "14px 32px", borderRadius: 8, fontSize: 16, fontWeight: 700, cursor: "pointer" }}>Try It Live →</button>
            <button onClick={() => setPage("docs")} style={{ background: "transparent", color: "#fff", border: "1px solid #333", padding: "14px 32px", borderRadius: 8, fontSize: 16, fontWeight: 500, cursor: "pointer" }}>API Reference</button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ display: "flex", justifyContent: "center", gap: 48, padding: "0 32px 60px", flexWrap: "wrap" }}>
        {[["12", "API Endpoints"], ["348", "Government Benefits"], ["23", "Years of Tax Data"], ["112", "FRE Occupations"], ["31", "County Thresholds"], ["40", "Budget Changes"]].map(([n, l]) => (
          <div key={l} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#4ade80", letterSpacing: -1 }}>{n}</div>
            <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </section>

      {/* Code Examples */}
      <section style={{ padding: "60px 32px", maxWidth: 900, margin: "0 auto" }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, textAlign: "center", marginBottom: 8, letterSpacing: -1 }}>Start in minutes</h2>
        <p style={{ textAlign: "center", color: "#666", marginBottom: 32 }}>One API key. Full access to Ireland's tax and benefits data.</p>
        <div style={{ display: "flex", gap: 4, marginBottom: 2 }}>
          {["typescript", "python", "curl"].map(l => (
            <button key={l} onClick={() => setLang(l)} style={{ background: lang === l ? "#1e293b" : "transparent", border: "1px solid", borderColor: lang === l ? "#334155" : "transparent", borderBottom: "none", color: lang === l ? "#4ade80" : "#666", padding: "8px 16px", borderRadius: "6px 6px 0 0", fontSize: 13, fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>{l}</button>
          ))}
        </div>
        <pre style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "0 8px 8px 8px", padding: 24, overflow: "auto", fontSize: 13, lineHeight: 1.6, color: "#e2e8f0", fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>{EXAMPLES[lang]}</pre>
      </section>

      {/* Features Grid */}
      <section style={{ padding: "60px 32px", maxWidth: 1000, margin: "0 auto" }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, textAlign: "center", marginBottom: 40, letterSpacing: -1 }}>Built for developers</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {[
            ["⚡", "Tax Time Machine", "Full gross-to-net calculations for any year 2004-2026. PAYE, USC, PRSI with band-level breakdowns."],
            ["🏥", "Benefits Intelligence", "348 government schemes searchable by category, department, means test. Eligibility checking with confidence scores."],
            ["🔄", "Life Event Engine", "15 life events mapped to cascading benefits. Having a baby triggers 31 benefits worth €87K+."],
            ["📊", "Batch Payroll", "Process up to 1,000 employees in one API call. Individual breakdowns + payroll summary totals."],
            ["🔔", "Regulatory Webhooks", "Subscribe to rate changes, budget announcements, and compliance alerts. HMAC-signed payloads."],
            ["🏘️", "County Intelligence", "HAP limits, medical card thresholds, social housing bands for all 31 local authorities."],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ background: "#111118", border: "1px solid #1a1a2e", borderRadius: 12, padding: 24 }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 13, color: "#888", lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "60px 32px", textAlign: "center" }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>Ready to build?</h2>
        <button onClick={() => setPage("pricing")} style={{ background: "#4ade80", color: "#000", border: "none", padding: "14px 32px", borderRadius: 8, fontSize: 16, fontWeight: 700, cursor: "pointer" }}>View Pricing →</button>
      </section>
    </div>
  );
}

// ─── API Reference ──────────────────────────────────

function DocsPage() {
  const [open, setOpen] = useState(null);
  const tags = [...new Set(ENDPOINTS.map(e => e.tag))];
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 32px" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 8, letterSpacing: -1 }}>API Reference</h1>
      <p style={{ color: "#888", marginBottom: 40, fontSize: 15 }}>12 endpoints across Tax, Benefits, Utility, and Enterprise categories. All require Bearer token authentication unless noted.</p>

      <div style={{ background: "#111118", border: "1px solid #1e293b", borderRadius: 8, padding: 16, marginBottom: 32 }}>
        <div style={{ fontSize: 12, color: "#888", marginBottom: 8, fontWeight: 600 }}>BASE URL</div>
        <code style={{ color: "#4ade80", fontSize: 14 }}>{BASE}</code>
      </div>

      <div style={{ background: "#111118", border: "1px solid #1e293b", borderRadius: 8, padding: 16, marginBottom: 40 }}>
        <div style={{ fontSize: 12, color: "#888", marginBottom: 8, fontWeight: 600 }}>AUTHENTICATION</div>
        <code style={{ color: "#e2e8f0", fontSize: 13 }}>Authorization: Bearer gcia_live_your_api_key</code>
      </div>

      {tags.map(tag => (
        <div key={tag} style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, color: "#fff", borderBottom: "1px solid #1a1a2e", paddingBottom: 8 }}>{tag}</h2>
          {ENDPOINTS.filter(e => e.tag === tag).map((ep, i) => (
            <div key={i} style={{ background: "#0c0c14", border: "1px solid #1a1a2e", borderRadius: 8, marginBottom: 8, overflow: "hidden" }}>
              <div onClick={() => setOpen(open === `${tag}-${i}` ? null : `${tag}-${i}`)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", cursor: "pointer" }}>
                <MethodBadge method={ep.method} />
                <code style={{ color: "#e2e8f0", fontSize: 14, fontWeight: 600 }}>{ep.path}</code>
                <span style={{ color: "#666", fontSize: 13, marginLeft: "auto" }}>{ep.desc}</span>
                <span style={{ color: "#444", fontSize: 11, background: "#1a1a2e", padding: "2px 8px", borderRadius: 10 }}>{ep.tier}</span>
              </div>
              {open === `${tag}-${i}` && (
                <div style={{ padding: "0 16px 16px", borderTop: "1px solid #1a1a2e" }}>
                  <div style={{ marginTop: 12, fontSize: 13, color: "#888" }}>{ep.desc}</div>
                  <div style={{ marginTop: 8 }}>
                    <code style={{ fontSize: 12, color: "#4ade80" }}>curl {ep.method === "GET" ? "" : `-X ${ep.method} `}"{BASE}/{ep.fn}" -H "Authorization: Bearer $KEY"</code>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── Playground ─────────────────────────────────────

function PlaygroundPage() {
  const [apiKey, setApiKey] = useState("gcia_test_db15d04543e74d1bb4effae75ea76f80");
  const [method, setMethod] = useState("POST");
  const [endpoint, setEndpoint] = useState("gcia-tax-calculate");
  const [body, setBody] = useState(JSON.stringify(PLAYGROUND_PRESETS[0].body, null, 2));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [time, setTime] = useState(null);

  const loadPreset = (p) => {
    setMethod(p.method);
    setEndpoint(p.fn);
    setBody(p.body ? JSON.stringify(p.body, null, 2) : "");
  };

  const send = async () => {
    setLoading(true);
    setResult(null);
    const start = performance.now();
    try {
      const opts = { method, headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" } };
      if (method === "POST" && body.trim()) opts.body = body;
      const res = await fetch(`${BASE}/${endpoint}`, opts);
      const data = await res.json();
      setStatus(res.status);
      setTime(Math.round(performance.now() - start));
      setResult(JSON.stringify(data, null, 2));
    } catch (e) {
      setStatus(500);
      setTime(Math.round(performance.now() - start));
      setResult(e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 32px" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 8, letterSpacing: -1 }}>Playground</h1>
      <p style={{ color: "#888", marginBottom: 24, fontSize: 15 }}>Test every endpoint live. Responses are real.</p>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 24 }}>
        {PLAYGROUND_PRESETS.map((p, i) => (
          <button key={i} onClick={() => loadPreset(p)} style={{ background: "#111118", border: "1px solid #1e293b", color: "#ccc", padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer" }}>{p.label}</button>
        ))}
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: 1 }}>API Key</label>
        <input value={apiKey} onChange={e => setApiKey(e.target.value)} style={{ width: "100%", background: "#0c0c14", border: "1px solid #1e293b", borderRadius: 6, padding: "10px 12px", color: "#fff", fontSize: 13, fontFamily: "monospace", marginTop: 4 }} />
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <div>
          <label style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: 1 }}>Method</label>
          <select value={method} onChange={e => setMethod(e.target.value)} style={{ display: "block", background: "#0c0c14", border: "1px solid #1e293b", borderRadius: 6, padding: "10px 12px", color: "#fff", fontSize: 13, marginTop: 4, width: 100 }}>
            <option>GET</option><option>POST</option><option>DELETE</option>
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: 1 }}>Endpoint</label>
          <input value={endpoint} onChange={e => setEndpoint(e.target.value)} style={{ width: "100%", background: "#0c0c14", border: "1px solid #1e293b", borderRadius: 6, padding: "10px 12px", color: "#fff", fontSize: 13, fontFamily: "monospace", marginTop: 4 }} />
        </div>
      </div>

      {method === "POST" && (
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: 1 }}>Request Body</label>
          <textarea value={body} onChange={e => setBody(e.target.value)} rows={10} style={{ width: "100%", background: "#0c0c14", border: "1px solid #1e293b", borderRadius: 6, padding: 12, color: "#e2e8f0", fontSize: 13, fontFamily: "'JetBrains Mono', monospace", marginTop: 4, resize: "vertical" }} />
        </div>
      )}

      <button onClick={send} disabled={loading} style={{ background: loading ? "#333" : "#4ade80", color: "#000", border: "none", padding: "12px 32px", borderRadius: 8, fontSize: 16, fontWeight: 700, cursor: loading ? "wait" : "pointer", width: "100%" }}>{loading ? "⏳ Sending..." : "🚀 Send Request"}</button>

      {result && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <span style={{ background: status < 300 ? "#064e3b" : status < 500 ? "#78350f" : "#7f1d1d", color: status < 300 ? "#4ade80" : status < 500 ? "#fbbf24" : "#f87171", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{status}</span>
            <span style={{ color: "#666", fontSize: 12 }}>{time}ms</span>
          </div>
          <pre style={{ background: "#0c0c14", border: "1px solid #1e293b", borderRadius: 8, padding: 16, overflow: "auto", maxHeight: 500, fontSize: 12, lineHeight: 1.5, color: "#e2e8f0", fontFamily: "'JetBrains Mono', monospace" }}>{result}</pre>
        </div>
      )}
    </div>
  );
}

// ─── Pricing ────────────────────────────────────────

function PricingPage() {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 32px" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, textAlign: "center", marginBottom: 8, letterSpacing: -1 }}>Simple, transparent pricing</h1>
      <p style={{ textAlign: "center", color: "#888", marginBottom: 48, fontSize: 15 }}>Start free. Scale when ready. No hidden fees.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: 12 }}>
        {TIERS.map(t => (
          <div key={t.name} style={{ background: t.highlight ? "linear-gradient(135deg, #111118, #0a1a10)" : "#111118", border: `1px solid ${t.highlight ? "#4ade8040" : "#1a1a2e"}`, borderRadius: 12, padding: 24, position: "relative" }}>
            {t.highlight && <div style={{ position: "absolute", top: -10, right: 16, background: "#4ade80", color: "#000", padding: "2px 10px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>POPULAR</div>}
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{t.name}</h3>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#4ade80", marginBottom: 4 }}>{t.price}{t.price !== "Free" && t.price !== "Custom" && <span style={{ fontSize: 14, color: "#888", fontWeight: 400 }}>/mo</span>}</div>
            <div style={{ fontSize: 12, color: "#666", marginBottom: 16 }}>{t.calls} · {t.jurisdictions}</div>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 20px" }}>
              {t.features.map(f => <li key={f} style={{ fontSize: 12, color: "#aaa", padding: "3px 0", display: "flex", gap: 6 }}><span style={{ color: "#4ade80" }}>✓</span>{f}</li>)}
            </ul>
            <button style={{ width: "100%", background: t.highlight ? "#4ade80" : "transparent", color: t.highlight ? "#000" : "#4ade80", border: `1px solid ${t.highlight ? "#4ade80" : "#4ade8040"}`, padding: "10px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{t.cta}</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard ──────────────────────────────────────

function DashboardPage() {
  const [apiKey] = useState("gcia_test_db15d04543e74d1bb4effae75ea76f80");
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchUsage = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/gcia-health`, { headers: { Authorization: `Bearer ${apiKey}` } });
      const data = await res.json();
      setUsage(data);
    } catch (e) {
      setUsage({ error: e.message });
    }
    setLoading(false);
  };

  useEffect(() => { fetchUsage(); }, []);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 32px" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 32, letterSpacing: -1 }}>Dashboard</h1>

      {/* API Key Card */}
      <div style={{ background: "#111118", border: "1px solid #1e293b", borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Your API Key</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <code style={{ flex: 1, background: "#0c0c14", padding: "12px 16px", borderRadius: 6, color: "#4ade80", fontSize: 14, fontFamily: "monospace", border: "1px solid #1e293b" }}>{apiKey}</code>
          <button onClick={() => navigator.clipboard?.writeText(apiKey)} style={{ background: "#1e293b", color: "#ccc", border: "none", padding: "12px 16px", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>Copy</button>
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
          <div style={{ background: "#4ade8015", border: "1px solid #4ade8030", borderRadius: 8, padding: "8px 16px" }}>
            <div style={{ fontSize: 11, color: "#888" }}>Tier</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#4ade80" }}>Enterprise</div>
          </div>
          <div style={{ background: "#3b82f615", border: "1px solid #3b82f630", borderRadius: 8, padding: "8px 16px" }}>
            <div style={{ fontSize: 11, color: "#888" }}>Quota</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#3b82f6" }}>999,999/mo</div>
          </div>
          <div style={{ background: "#f59e0b15", border: "1px solid #f59e0b30", borderRadius: 8, padding: "8px 16px" }}>
            <div style={{ fontSize: 11, color: "#888" }}>Rate Limit</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#f59e0b" }}>1,000/min</div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {[["12", "Endpoints Live", "#4ade80"], ["348", "Benefits", "#a855f7"], ["23", "Years Tax Data", "#3b82f6"], ["<500ms", "Avg Response", "#f59e0b"]].map(([val, label, color]) => (
          <div key={label} style={{ background: "#111118", border: "1px solid #1e293b", borderRadius: 12, padding: 20, textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color }}>{val}</div>
            <div style={{ fontSize: 11, color: "#666", marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Health Status */}
      <div style={{ background: "#111118", border: "1px solid #1e293b", borderRadius: 12, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>API Health</h3>
          <button onClick={fetchUsage} disabled={loading} style={{ background: "#1e293b", color: "#ccc", border: "none", padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer" }}>{loading ? "Loading..." : "Refresh"}</button>
        </div>
        {usage && !usage.error ? (
          <pre style={{ background: "#0c0c14", border: "1px solid #1e293b", borderRadius: 8, padding: 16, overflow: "auto", fontSize: 12, color: "#e2e8f0", fontFamily: "monospace", maxHeight: 300 }}>{JSON.stringify(usage, null, 2)}</pre>
        ) : (
          <div style={{ color: "#f87171" }}>{usage?.error || "Loading..."}</div>
        )}
      </div>
    </div>
  );
}

// ─── App ────────────────────────────────────────────

export default function PortalApp() {
  const [page, setPage] = useState("home");

  return (
    <div style={{ minHeight: "100vh", background: "#08080c", color: "#e0e0e0", fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      <Nav page={page} setPage={setPage} />
      {page === "home" && <HomePage setPage={setPage} />}
      {page === "docs" && <DocsPage />}
      {page === "playground" && <PlaygroundPage />}
      {page === "pricing" && <PricingPage />}
      {page === "dashboard" && <DashboardPage />}
      <footer style={{ borderTop: "1px solid #1a1a2e", padding: "32px", textAlign: "center", color: "#444", fontSize: 12 }}>
        © 2026 GCIA Limited (LyfeSync Technologies) · Dublin, Ireland · All rights reserved
      </footer>
    </div>
  );
}
