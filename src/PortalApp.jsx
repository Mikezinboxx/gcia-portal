/*
 * ═══════════════════════════════════════════════════════════════
 * IMPORTANT: PASTE YOUR EXISTING App.jsx CONTENT HERE
 * ═══════════════════════════════════════════════════════════════
 * 
 * This file should contain everything that was in your original
 * src/App.jsx (the Developer Portal: Home, API Reference, 
 * Playground, Pricing, Dashboard pages).
 * 
 * Steps:
 * 1. Go to github.com/Mikezinboxx/gcia-portal
 * 2. Click on src/App.jsx to view it
 * 3. Click the "Raw" button to see the raw code
 * 4. Select All (Ctrl+A) and Copy (Ctrl+C)
 * 5. Paste it below, replacing this entire comment block
 * 6. Change "export default function App()" to 
 *    "export default function PortalApp()"
 *    (just rename the function)
 * 
 * If the original used: import { useState } from 'react'
 * Keep those imports — they stay the same.
 * ═══════════════════════════════════════════════════════════════
 */

import { useState } from 'react'

export default function PortalApp() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0a0a0a', 
      color: '#e5e5e5',
      fontFamily: 'Inter, -apple-system, sans-serif'
    }}>
      {/* This is a placeholder. Replace with your actual portal content. */}
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ 
          display: 'inline-flex', alignItems: 'center', gap: '8px', 
          background: '#10b981', color: '#000', padding: '6px 16px', 
          borderRadius: '20px', fontSize: '14px', fontWeight: '600', marginBottom: '24px' 
        }}>
          Powered by 23 years of Irish tax data
        </div>
        <h1 style={{ fontSize: '48px', fontWeight: '800', lineHeight: '1.1', marginBottom: '20px' }}>
          Every tax rate. <span style={{ color: '#10b981' }}>Every benefit.</span> One API call.
        </h1>
        <p style={{ fontSize: '18px', color: '#737373', marginBottom: '40px' }}>
          The Global Compliance Intelligence API gives you programmatic access to Irish tax calculations, 
          348 government benefits, and historical rate data from 2004-2026.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <a href="/admin" style={{
            background: '#10b981', color: '#000', padding: '12px 32px', 
            borderRadius: '8px', fontWeight: '600', textDecoration: 'none', fontSize: '16px'
          }}>
            Admin Dashboard →
          </a>
        </div>
        <div style={{ 
          display: 'flex', gap: '40px', justifyContent: 'center', marginTop: '60px',
          flexWrap: 'wrap'
        }}>
          {[
            ['14', 'API Endpoints'],
            ['348', 'Calculation Rules'],
            ['23', 'Years of Tax Data'],
            ['112', 'FRE Occupations'],
            ['31', 'County Thresholds'],
            ['40', 'Budget Changes'],
          ].map(([num, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: '800', color: '#10b981' }}>{num}</div>
              <div style={{ fontSize: '13px', color: '#737373' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
