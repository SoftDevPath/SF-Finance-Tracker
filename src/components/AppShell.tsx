'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { signout } from '@/app/auth/actions'
import { Menu, X } from 'lucide-react'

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  const handleSignout = async () => {
    await signout()
  }

  const groups = ['MAIN', 'MODULES']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Mobile Top Navbar */}
      <header className="mobile-header">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: '#fff',
            cursor: 'pointer',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="logo-icon" style={{ width: '28px', height: '28px', fontSize: '11px', borderRadius: '7px' }}>FC</div>
          <span style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>FinCon ERP</span>
        </div>

        <div style={{ width: '36px' }} /> {/* Horizontal spacer balance */}
      </header>

      <div className="app-shell" style={{ flex: 1 }}>
        {/* Backdrop Overlay for mobile drawer */}
        <div
          className={`sidebar-overlay${isMobileMenuOpen ? ' open' : ''}`}
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Sidebar */}
        <aside className={`sidebar${isMobileMenuOpen ? ' open' : ''}`}>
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
    </div>
  )
}

