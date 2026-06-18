'use client'

import { useState } from 'react'
import Link from 'next/link'
import { login } from '@/app/auth/actions'
import { Mail, Lock, Loader2, ArrowRight, Check } from 'lucide-react'

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await login(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'radial-gradient(ellipse at 75% 10%, rgba(251,191,36,0.07) 0%, transparent 50%), radial-gradient(ellipse at 20% 90%, rgba(96,165,250,0.05) 0%, transparent 50%), #0a0c10',
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>
      {/* LEFT PANEL — Pricing Teaser */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '48px 56px',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        maxWidth: '560px',
      }}>
        {/* Logo */}
        <Link href="/pricing" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '48px' }}>
          <div style={{
            width: '38px', height: '38px', background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
            borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 900, fontSize: '14px', color: '#000', boxShadow: '0 0 20px rgba(251,191,36,0.3)'
          }}>FC</div>
          <span style={{ fontSize: '17px', fontWeight: 800, color: '#fff' }}>FinCon ERP</span>
        </Link>

        <div style={{
          display: 'inline-flex', gap: '6px', alignItems: 'center',
          background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)',
          padding: '4px 14px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
          color: '#fbbf24', letterSpacing: '0.06em', textTransform: 'uppercase',
          marginBottom: '20px', width: 'fit-content'
        }}>
          Construction Finance Platform
        </div>

        <h2 style={{ fontSize: '28px', fontWeight: 900, color: '#fff', lineHeight: 1.2, marginBottom: '16px', letterSpacing: '-0.02em' }}>
          Manage your project finances with confidence
        </h2>
        <p style={{ fontSize: '14px', color: '#9ba3c0', lineHeight: 1.7, marginBottom: '36px' }}>
          BOQ tracking · Contract management · Equipment costs · Payroll with Ethiopian tax compliance · Financial reports
        </p>

        {/* Plan Cards — compact */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
          {[
            {
              name: 'Free', price: 'ETB 0', period: 'forever', color: '#9ba3c0',
              feature: '1 project, up to 5 employees',
              href: '/signup',
            },
            {
              name: 'Professional', price: 'ETB 4,900', period: '/mo', color: '#fbbf24',
              feature: 'Unlimited projects & employees',
              href: '/signup?plan=pro',
              popular: true,
            },
            {
              name: 'Enterprise', price: 'ETB 12,900', period: '/mo', color: '#60a5fa',
              feature: 'Multi-company + API + dedicated support',
              href: '/signup?plan=enterprise',
            },
          ].map((plan) => (
            <Link
              key={plan.name}
              href={plan.href}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: plan.popular ? 'rgba(251,191,36,0.06)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${plan.popular ? 'rgba(251,191,36,0.25)' : 'rgba(255,255,255,0.07)'}`,
                borderRadius: '10px', padding: '14px 18px', textDecoration: 'none',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = plan.color + '55'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = plan.popular ? 'rgba(251,191,36,0.25)' : 'rgba(255,255,255,0.07)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: plan.color, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {plan.name}
                    {plan.popular && (
                      <span style={{
                        background: 'rgba(251,191,36,0.15)', color: '#fbbf24',
                        fontSize: '9px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px',
                        letterSpacing: '0.06em'
                      }}>POPULAR</span>
                    )}
                  </div>
                  <div style={{ fontSize: '11px', color: '#6b7694', marginTop: '2px' }}>{plan.feature}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <span style={{ fontSize: '14px', fontWeight: 800, color: plan.color }}>{plan.price}</span>
                <span style={{ fontSize: '11px', color: '#6b7694' }}>{plan.period}</span>
              </div>
            </Link>
          ))}
        </div>

        <Link href="/pricing" style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          fontSize: '13px', fontWeight: 600, color: '#fbbf24', textDecoration: 'none',
        }}>
          View full pricing comparison →
        </Link>

        {/* Trust badges */}
        <div style={{ marginTop: '40px', paddingTop: '28px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            {['Ethiopian Tax Compliant', 'ETB & Multi-currency', 'ERCA Payroll Ready'].map(badge => (
              <div key={badge} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#6b7694', fontWeight: 600 }}>
                <Check size={12} color="#34d399" />
                {badge}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — Login Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
      }}>
        <div style={{
          width: '100%',
          maxWidth: '400px',
        }}>
          <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#fff', marginBottom: '8px', letterSpacing: '-0.02em' }}>
            Welcome back
          </h1>
          <p style={{ fontSize: '14px', color: '#9ba3c0', marginBottom: '32px' }}>
            Sign in to your FinCon ERP account
          </p>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              color: '#f87171', padding: '12px 16px', borderRadius: '8px',
              fontSize: '13px', marginBottom: '24px'
            }} id="auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#9ba3c0', marginBottom: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#6b7694" style={{ position: 'absolute', left: '14px', top: '13px' }} />
                <input
                  id="email" name="email" type="email" required
                  style={{
                    width: '100%', background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.09)', borderRadius: '9px',
                    padding: '11px 14px 11px 42px', color: '#e8eaf0', fontSize: '14px',
                    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                    transition: 'border-color 0.15s'
                  }}
                  onFocus={e => (e.target.style.borderColor = '#f59e0b')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.09)')}
                  placeholder="you@company.com"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#9ba3c0', marginBottom: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#6b7694" style={{ position: 'absolute', left: '14px', top: '13px' }} />
                <input
                  id="password" name="password" type="password" required
                  style={{
                    width: '100%', background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.09)', borderRadius: '9px',
                    padding: '11px 14px 11px 42px', color: '#e8eaf0', fontSize: '14px',
                    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                    transition: 'border-color 0.15s'
                  }}
                  onFocus={e => (e.target.style.borderColor = '#f59e0b')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.09)')}
                  placeholder="••••••••"
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
                border: 'none', color: '#000', padding: '13px',
                borderRadius: '9px', fontWeight: 800, fontSize: '14px',
                cursor: 'pointer', display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '8px', marginTop: '4px',
                fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(251,191,36,0.3)',
                transition: 'transform 0.15s, box-shadow 0.15s'
              }}
              onMouseEnter={e => {
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(251,191,36,0.4)'
              }}
              onMouseLeave={e => {
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(251,191,36,0.3)'
              }}
              disabled={loading}
              id="login-btn"
            >
              {loading ? (
                <>
                  <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Signing In…</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div style={{ marginTop: '28px', textAlign: 'center', fontSize: '13px', color: '#9ba3c0' }}>
            Don't have an account?{' '}
            <Link href="/signup" style={{ color: '#fbbf24', fontWeight: 700, textDecoration: 'none' }}>Sign Up Free</Link>
          </div>

          <div style={{ marginTop: '12px', textAlign: 'center' }}>
            <Link href="/pricing" style={{ fontSize: '12px', color: '#6b7694', textDecoration: 'none' }}>
              View pricing plans →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
