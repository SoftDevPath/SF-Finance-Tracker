'use client'

import React, { useEffect, useState } from 'react'
import AppShell from '@/components/AppShell'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

interface DashStat {
  label: string
  value: string | number
  sub: string
  icon: string
  color: string
}

const MODULE_CARDS = [
  {
    title: 'BOQ Management',
    desc: 'Import BOQ from CSV/Excel, track planned vs. actual quantities, and get alerts on variances >10%.',
    href: '/boq',
    icon: '📋',
    color: 'var(--amber-500)',
    glow: 'rgba(251,191,36,0.08)',
  },
  {
    title: 'Contract Management',
    desc: 'Master contract details, milestone tracking, variation orders, and payment reconciliation.',
    href: '/contracts',
    icon: '📝',
    color: 'var(--blue-400)',
    glow: 'rgba(96,165,250,0.08)',
  },
  {
    title: 'Machinery & Equipment',
    desc: 'Asset register for excavators, dump trucks & loaders. Daily cost tracking and utilization reports.',
    href: '/equipment',
    icon: '🚜',
    color: 'var(--green-400)',
    glow: 'rgba(52,211,153,0.08)',
  },
  {
    title: 'Fuel Management',
    desc: 'Daily fuel logs per machine, cost-per-liter tracking, and consumption trend analysis.',
    href: '/fuel',
    icon: '⛽',
    color: 'var(--red-400)',
    glow: 'rgba(248,113,113,0.08)',
  },
  {
    title: 'Employee Payroll',
    desc: 'Daily timesheets, overtime calculation, Ethiopian income tax deductions, and payslip generation.',
    href: '/payroll',
    icon: '👷',
    color: 'var(--purple-400)',
    glow: 'rgba(192,132,252,0.08)',
  },
  {
    title: 'Financial Reports',
    desc: 'Project P&L, cost vs. budget analysis, and cash flow summaries — printable and exportable.',
    href: '/reports',
    icon: '📊',
    color: 'var(--amber-400)',
    glow: 'rgba(251,191,36,0.08)',
  },
]

export default function HomePage() {
  const supabase = createClient()
  const [stats, setStats] = useState({ projects: 0, equipment: 0, employees: 0, equipment_active: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      const [{ count: projCount }, { count: eqCount }, { count: empCount }, { count: eqActiveCount }] = await Promise.all([
        supabase.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'Active'),
        supabase.from('equipment').select('*', { count: 'exact', head: true }),
        supabase.from('employees').select('*', { count: 'exact', head: true }).eq('status', 'Active'),
        supabase.from('equipment').select('*', { count: 'exact', head: true }).eq('status', 'Active'),
      ])
      setStats({
        projects: projCount ?? 0,
        equipment: eqCount ?? 0,
        employees: empCount ?? 0,
        equipment_active: eqActiveCount ?? 0,
      })
      setLoading(false)
    }
    loadStats()
  }, [])

  const dashStats: DashStat[] = [
    { label: 'Active Projects', value: stats.projects, sub: 'Under CCCC subcontract', icon: '🏗️', color: 'var(--amber-500)' },
    { label: 'Total Equipment', value: stats.equipment, sub: `${stats.equipment_active} currently active`, icon: '🚜', color: 'var(--green-400)' },
    { label: 'Active Employees', value: stats.employees, sub: 'On site workforce', icon: '👷', color: 'var(--blue-400)' },
    { label: 'Fleet Active Rate', value: stats.equipment > 0 ? `${Math.round((stats.equipment_active / stats.equipment) * 100)}%` : '—', sub: 'Equipment utilization', icon: '⚡', color: 'var(--purple-400)' },
  ]

  return (
    <AppShell>
      {/* Hero Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(251,191,36,0.08) 0%, transparent 50%), var(--slate-850)',
        borderBottom: '1px solid var(--border-dim)',
        padding: '40px 32px 32px',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)',
              padding: '4px 14px', borderRadius: '999px', fontSize: '11px',
              fontWeight: 700, color: 'var(--amber-400)', letterSpacing: '0.05em',
              textTransform: 'uppercase', marginBottom: '12px'
            }}>
              CCCC Subcontractor Management Portal
            </div>
            <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.15, marginBottom: '10px' }}>
              FinCon ERP
            </h1>
            <p style={{ fontSize: '15px', color: 'var(--slate-400)', maxWidth: '540px', lineHeight: 1.6 }}>
              Enterprise-grade construction finance platform — track BOQ, manage contracts, control equipment costs, and process payroll with Ethiopian tax compliance.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link href="/boq" className="btn btn-primary">
              📋 Open BOQ
            </Link>
            <Link href="/reports" className="btn btn-secondary">
              📊 View Reports
            </Link>
          </div>
        </div>
      </div>

      <div className="page-body animate-fade">
        {/* Stats */}
        <div className="stat-grid">
          {dashStats.map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-card-icon" style={{ background: s.color.replace(')', ', 0.12)').replace('var(', 'rgba(').replace('--amber-500', '251,191,36').replace('--green-400', '52,211,153').replace('--blue-400', '96,165,250').replace('--purple-400', '192,132,252'), backgroundColor: `color-mix(in srgb, ${s.color} 15%, transparent)` }}>
                {s.icon}
              </div>
              {loading ? (
                <div style={{ height: '26px', width: '60px', background: 'var(--slate-700)', borderRadius: '6px', animation: 'pulse 1.5s ease infinite' }} />
              ) : (
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              )}
              <div className="stat-label">{s.label}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Module Grid */}
        <div style={{ marginBottom: '8px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>ERP Modules</h2>
          <p style={{ fontSize: '13px', color: 'var(--slate-400)' }}>Select a module to get started</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginTop: '16px' }}>
          {MODULE_CARDS.map((m, i) => (
            <Link
              key={i}
              href={m.href}
              style={{
                display: 'block',
                background: `linear-gradient(135deg, ${m.glow}, rgba(255,255,255,0.01))`,
                border: '1px solid var(--border-dim)',
                borderRadius: '14px',
                padding: '22px',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-dim)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              }}
              id={`module-card-${m.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div style={{ fontSize: '28px', marginBottom: '12px' }}>{m.icon}</div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {m.title}
                <span style={{ fontSize: '12px', color: m.color }}>→</span>
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--slate-400)', lineHeight: 1.55 }}>{m.desc}</p>
            </Link>
          ))}
        </div>

        {/* Footer note */}
        <div style={{ marginTop: '36px', padding: '16px 20px', background: 'var(--surface-2)', border: '1px solid var(--border-dim)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '18px' }}>🏗️</span>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>FinCon ERP — CCCC Construction Finance Platform</div>
            <div style={{ fontSize: '12px', color: 'var(--slate-400)' }}>
              8 Excavators · 12 Dump Trucks · 4 Wheel Loaders · Active workforce management
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
