'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { signout } from '@/app/auth/actions'

const NAV_ITEMS = [
  { label: 'Overview', href: '/', icon: '🏠', group: 'MAIN' },
  { label: 'Pricing & Plans', href: '/pricing', icon: '💳', group: 'MAIN' },
  { label: 'BOQ Management', href: '/boq', icon: '📋', group: 'MODULES' },
  { label: 'Contracts', href: '/contracts', icon: '📝', group: 'MODULES' },
  { label: 'Equipment', href: '/equipment', icon: '🚜', group: 'MODULES' },
  { label: 'Fuel Management', href: '/fuel', icon: '⛽', group: 'MODULES' },
  { label: 'Payroll', href: '/payroll', icon: '👷', group: 'MODULES' },
  { label: 'Reports', href: '/reports', icon: '📊', group: 'MODULES' },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleSignout = async () => {
    await signout()
  }

  const groups = ['MAIN', 'MODULES']

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">
            <div className="logo-icon">FC</div>
            <div>
              <div className="logo-text">FinCon ERP</div>
              <div className="logo-sub">Construction Finance Platform</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {groups.map(group => {
            const items = NAV_ITEMS.filter(n => n.group === group)
            return (
              <React.Fragment key={group}>
                <div className="nav-label">{group}</div>
                {items.map(item => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-link${pathname === item.href ? ' active' : ''}`}
                  >
                    <span style={{ fontSize: '14px' }}>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </React.Fragment>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '11px', color: 'var(--slate-400)', padding: '0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </div>
              <button onClick={handleSignout} className="btn btn-danger btn-sm w-full">
                Sign Out
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm w-full" style={{ justifyContent: 'center' }}>
              Sign In
            </Link>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className="main-content">
        {children}
      </div>
    </div>
  )
}
