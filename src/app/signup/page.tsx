'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signup } from '@/app/auth/actions'
import { Mail, Lock, Loader2, UserPlus, CheckCircle } from 'lucide-react'

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await signup(formData)

    setLoading(false)

    if (!result) return // redirected successfully

    if (result.error && typeof result.error === 'string') {
      setError(result.error)
    } else if ((result as any).confirm) {
      setConfirmed(true)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'radial-gradient(ellipse at 75% 10%, rgba(251,191,36,0.07) 0%, transparent 50%), radial-gradient(ellipse at 20% 90%, rgba(96,165,250,0.05) 0%, transparent 50%), #0a0c10',
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>
      {/* LEFT PANEL — Plan Teaser */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '48px 56px',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        maxWidth: '520px',
      }}>
        <Link href="/pricing" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '48px' }}>
          <div style={{
            width: '38px', height: '38px', background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
            borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 900, fontSize: '14px', color: '#000', boxShadow: '0 0 20px rgba(251,191,36,0.3)'
          }}>FC</div>
          <span style={{ fontSize: '17px', fontWeight: 800, color: '#fff' }}>FinCon ERP</span>
        </Link>

        <h2 style={{ fontSize: '26px', fontWeight: 900, color: '#fff', lineHeight: 1.25, marginBottom: '14px', letterSpacing: '-0.02em' }}>
          Start free, scale with your project
        </h2>
        <p style={{ fontSize: '14px', color: '#9ba3c0', lineHeight: 1.7, marginBottom: '32px' }}>
          No credit card required. Access BOQ management, payroll, equipment tracking, and financial reports from day one.
        </p>

        {/* Feature highlights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '36px' }}>
          {[
            { icon: '📋', text: 'BOQ Management with variance alerts' },
            { icon: '👷', text: 'Ethiopian payroll & ERCA tax compliance' },
            { icon: '🚜', text: 'Equipment register & fuel tracking' },
            { icon: '📊', text: 'P&L reports & cash flow analysis' },
            { icon: '📝', text: 'Contract milestones & variation orders' },
          ].map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '8px',
                background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0
              }}>{f.icon}</div>
              <span style={{ fontSize: '13px', color: '#c8cfdf', fontWeight: 500 }}>{f.text}</span>
            </div>
          ))}
        </div>

        <Link href="/pricing" style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          fontSize: '13px', fontWeight: 600, color: '#fbbf24', textDecoration: 'none'
        }}>
          Compare all plans →
        </Link>
      </div>

      {/* RIGHT PANEL — Signup Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          {/* Confirmation State */}
          {confirmed ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 24px'
              }}>
                <CheckCircle size={32} color="#34d399" />
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 900, color: '#fff', marginBottom: '12px' }}>
                Check your email!
              </h1>
              <p style={{ fontSize: '14px', color: '#9ba3c0', lineHeight: 1.7, marginBottom: '28px' }}>
                We sent a confirmation link to your email address. Click the link to activate your FinCon ERP account.
              </p>
              <div style={{
                background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)',
                borderRadius: '10px', padding: '16px', fontSize: '13px', color: '#34d399', marginBottom: '28px'
              }}>
                💡 Don't see it? Check your spam/junk folder.
              </div>
              <Link href="/login" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(135deg,#f59e0b,#fbbf24)', color: '#000',
                padding: '13px', borderRadius: '9px', fontSize: '14px', fontWeight: 800,
                textDecoration: 'none'
              }}>
                Go to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#fff', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                Create your account
              </h1>
              <p style={{ fontSize: '14px', color: '#9ba3c0', marginBottom: '32px' }}>
                Free plan · No credit card required
              </p>

              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
                  color: '#f87171', padding: '12px 16px', borderRadius: '9px',
                  fontSize: '13px', marginBottom: '20px', lineHeight: 1.5
                }} id="signup-error">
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
                      id="password" name="password" type="password" required minLength={8}
                      style={{
                        width: '100%', background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.09)', borderRadius: '9px',
                        padding: '11px 14px 11px 42px', color: '#e8eaf0', fontSize: '14px',
                        outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                        transition: 'border-color 0.15s'
                      }}
                      onFocus={e => (e.target.style.borderColor = '#f59e0b')}
                      onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.09)')}
                      placeholder="Min. 8 characters"
                      disabled={loading}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#4a5168', marginTop: '6px' }}>
                    Use at least 8 characters with a mix of letters and numbers
                  </div>
                </div>

                <button
                  type="submit"
                  style={{
                    background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
                    border: 'none', color: '#000', padding: '13px',
                    borderRadius: '9px', fontWeight: 800, fontSize: '14px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    marginTop: '4px', fontFamily: 'inherit',
                    boxShadow: '0 4px 16px rgba(251,191,36,0.3)',
                    opacity: loading ? 0.7 : 1,
                    transition: 'transform 0.15s, box-shadow 0.15s'
                  }}
                  onMouseEnter={e => !loading && ((e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)')}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.transform = 'translateY(0)')}
                  disabled={loading}
                  id="signup-btn"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                      <span>Creating Account…</span>
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} />
                      <span>Create Free Account</span>
                    </>
                  )}
                </button>
              </form>

              <p style={{ marginTop: '20px', fontSize: '11px', color: '#4a5168', textAlign: 'center', lineHeight: 1.6 }}>
                By signing up you agree to our Terms of Service and Privacy Policy.
              </p>

              <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px', color: '#9ba3c0' }}>
                Already have an account?{' '}
                <Link href="/login" style={{ color: '#fbbf24', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
