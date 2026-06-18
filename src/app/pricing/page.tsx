'use client'

import React, { useState } from 'react'
import Link from 'next/link'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    badge: null,
    priceMonthly: 0,
    priceYearly: 0,
    desc: 'Perfect for small teams getting started',
    color: 'var(--slate-400)',
    glow: 'rgba(107,118,148,0.08)',
    border: 'var(--border-dim)',
    cta: 'Get Started Free',
    ctaHref: '/signup',
    ctaStyle: 'secondary',
    features: [
      { text: '1 Project', included: true },
      { text: 'BOQ Management (up to 50 items)', included: true },
      { text: 'Equipment Register (up to 10 assets)', included: true },
      { text: 'Payroll (up to 5 employees)', included: true },
      { text: 'Basic Financial Reports', included: true },
      { text: 'Fuel Management', included: false },
      { text: 'Contract Management', included: false },
      { text: 'Multi-project Dashboard', included: false },
      { text: 'CSV/Excel Import', included: false },
      { text: 'Priority Support', included: false },
    ],
  },
  {
    id: 'monthly',
    name: 'Professional',
    badge: 'MOST POPULAR',
    priceMonthly: 4900,
    priceYearly: Math.round(4900 * 12 * 0.75),
    desc: 'Full ERP for active construction projects',
    color: 'var(--amber-400)',
    glow: 'rgba(251,191,36,0.1)',
    border: 'rgba(251,191,36,0.35)',
    cta: 'Start Professional',
    ctaHref: '/signup?plan=pro',
    ctaStyle: 'primary',
    features: [
      { text: 'Unlimited Projects', included: true },
      { text: 'Full BOQ Management + CSV Import', included: true },
      { text: 'Unlimited Equipment Register', included: true },
      { text: 'Unlimited Employees & Payroll', included: true },
      { text: 'Advanced Financial Reports', included: true },
      { text: 'Full Fuel Management', included: true },
      { text: 'Contract & Milestone Tracking', included: true },
      { text: 'Multi-project Dashboard', included: true },
      { text: 'Ethiopian Tax Automation', included: true },
      { text: 'Email Support (48h SLA)', included: true },
    ],
  },
  {
    id: 'yearly',
    name: 'Enterprise',
    badge: 'BEST VALUE',
    priceMonthly: 12900,
    priceYearly: Math.round(12900 * 12 * 0.70),
    desc: 'For large contractors and multi-site operations',
    color: 'var(--blue-400)',
    glow: 'rgba(96,165,250,0.08)',
    border: 'rgba(96,165,250,0.3)',
    cta: 'Contact Sales',
    ctaHref: '/signup?plan=enterprise',
    ctaStyle: 'blue',
    features: [
      { text: 'Everything in Professional', included: true },
      { text: 'Multi-company / Sub-company support', included: true },
      { text: 'Custom BOQ templates', included: true },
      { text: 'Advanced role-based access', included: true },
      { text: 'Payroll bulk export (Excel/PDF)', included: true },
      { text: 'API access for integrations', included: true },
      { text: 'Custom branding', included: true },
      { text: 'Dedicated account manager', included: true },
      { text: 'On-site training sessions', included: true },
      { text: 'Priority Support (4h SLA)', included: true },
    ],
  },
]

export default function PricingPage() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 60% 0%, rgba(251,191,36,0.07) 0%, transparent 55%), radial-gradient(ellipse at 10% 100%, rgba(96,165,250,0.06) 0%, transparent 55%), #0a0c10',
      color: '#e8eaf0',
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>
      {/* Nav */}
      <nav style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
        backgroundColor: 'rgba(10,12,16,0.85)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              width: '34px', height: '34px', background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
              borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 900, fontSize: '13px', color: '#000', boxShadow: '0 0 16px rgba(251,191,36,0.3)'
            }}>FC</div>
            <span style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>FinCon ERP</span>
          </Link>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Link href="/login" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--slate-300)', padding: '8px 16px', borderRadius: '8px', textDecoration: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
              onMouseLeave={e => (e.currentTarget.style.color = '#c8cfdf')}
            >Sign In</Link>
            <Link href="/signup" style={{
              background: 'linear-gradient(135deg,#f59e0b,#fbbf24)', color: '#000',
              padding: '9px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 700,
              textDecoration: 'none', boxShadow: '0 2px 8px rgba(251,191,36,0.25)'
            }}>Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '64px 24px 40px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)',
          padding: '5px 16px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
          color: '#fbbf24', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '20px'
        }}>
          Transparent Pricing
        </div>
        <h1 style={{ fontSize: '42px', fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: '16px' }}>
          Choose Your Plan
        </h1>
        <p style={{ fontSize: '16px', color: '#9ba3c0', maxWidth: '480px', margin: '0 auto 36px', lineHeight: 1.6 }}>
          Start free, scale as your project grows. All plans include the FinCon ERP construction finance platform.
        </p>

        {/* Billing Toggle */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0',
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '10px', padding: '4px'
        }}>
          {(['monthly', 'yearly'] as const).map(b => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              style={{
                padding: '8px 22px', borderRadius: '7px', fontSize: '13px', fontWeight: 700,
                border: 'none', cursor: 'pointer', transition: 'all 0.2s ease',
                background: billing === b ? 'linear-gradient(135deg,#f59e0b,#fbbf24)' : 'transparent',
                color: billing === b ? '#000' : '#9ba3c0',
              }}
            >
              {b === 'monthly' ? 'Monthly' : 'Yearly'}
              {b === 'yearly' && (
                <span style={{
                  marginLeft: '6px', background: 'rgba(0,0,0,0.2)', borderRadius: '4px',
                  padding: '1px 6px', fontSize: '10px', fontWeight: 800
                }}>SAVE 25-30%</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div style={{
        maxWidth: '1100px', margin: '0 auto', padding: '0 24px 80px',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px',
      }}>
        {PLANS.map((plan, i) => {
          const price = billing === 'monthly'
            ? plan.priceMonthly
            : plan.id === 'free' ? 0 : Math.round(plan.priceYearly / 12)

          const isPopular = plan.id === 'monthly'

          return (
            <div
              key={plan.id}
              style={{
                background: isPopular
                  ? 'linear-gradient(160deg, rgba(251,191,36,0.06), rgba(255,255,255,0.02))'
                  : 'rgba(20,23,32,0.9)',
                border: `1px solid ${plan.border}`,
                borderRadius: '18px',
                padding: '32px',
                position: 'relative',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                boxShadow: isPopular ? '0 0 40px rgba(251,191,36,0.12)' : 'none',
              }}
              onMouseEnter={e => {
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = isPopular
                  ? '0 8px 50px rgba(251,191,36,0.2)'
                  : '0 8px 30px rgba(0,0,0,0.4)'
              }}
              onMouseLeave={e => {
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = isPopular
                  ? '0 0 40px rgba(251,191,36,0.12)'
                  : 'none'
              }}
            >
              {/* Badge */}
              {plan.badge && (
                <div style={{
                  position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)',
                  background: plan.id === 'monthly'
                    ? 'linear-gradient(135deg,#f59e0b,#fbbf24)'
                    : 'linear-gradient(135deg,#3b82f6,#60a5fa)',
                  color: '#000', padding: '4px 18px', borderRadius: '999px',
                  fontSize: '10px', fontWeight: 900, letterSpacing: '0.1em', whiteSpace: 'nowrap'
                }}>
                  {plan.badge}
                </div>
              )}

              {/* Plan Header */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: `color-mix(in srgb, ${plan.color} 12%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${plan.color} 25%, transparent)`,
                  padding: '4px 12px', borderRadius: '999px', marginBottom: '14px'
                }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: plan.color }} />
                  <span style={{ fontSize: '11px', fontWeight: 700, color: plan.color, letterSpacing: '0.05em' }}>{plan.name.toUpperCase()}</span>
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <span style={{ fontSize: '42px', fontWeight: 900, color: '#fff', letterSpacing: '-0.03em' }}>
                    {price === 0 ? 'Free' : `ETB ${price.toLocaleString()}`}
                  </span>
                  {price > 0 && (
                    <span style={{ fontSize: '14px', color: '#9ba3c0', marginLeft: '6px' }}>/mo</span>
                  )}
                </div>
                {billing === 'yearly' && price > 0 && (
                  <div style={{ fontSize: '12px', color: '#9ba3c0', marginBottom: '4px' }}>
                    Billed ETB {plan.priceYearly.toLocaleString()}/year
                    <span style={{ color: '#34d399', fontWeight: 700, marginLeft: '6px' }}>
                      Save ETB {(plan.priceMonthly * 12 - plan.priceYearly).toLocaleString()}
                    </span>
                  </div>
                )}
                <p style={{ fontSize: '13px', color: '#9ba3c0', lineHeight: 1.5 }}>{plan.desc}</p>
              </div>

              {/* CTA Button */}
              <Link
                href={plan.ctaHref}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: '13px', borderRadius: '10px', fontSize: '14px', fontWeight: 700,
                  textDecoration: 'none', marginBottom: '28px', transition: 'all 0.15s',
                  ...(plan.ctaStyle === 'primary'
                    ? { background: 'linear-gradient(135deg,#f59e0b,#fbbf24)', color: '#000', boxShadow: '0 4px 16px rgba(251,191,36,0.35)' }
                    : plan.ctaStyle === 'blue'
                    ? { background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', color: '#fff', boxShadow: '0 4px 16px rgba(59,130,246,0.3)' }
                    : { background: 'rgba(255,255,255,0.06)', color: '#e8eaf0', border: '1px solid rgba(255,255,255,0.1)' })
                }}
              >
                {plan.cta} →
              </Link>

              {/* Divider */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginBottom: '20px' }} />

              {/* Features */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
                {plan.features.map((f, fi) => (
                  <div key={fi} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: f.included ? 'rgba(52,211,153,0.12)' : 'rgba(255,255,255,0.04)',
                      fontSize: '10px'
                    }}>
                      {f.included ? '✓' : '✕'}
                    </div>
                    <span style={{
                      fontSize: '13px',
                      color: f.included ? '#c8cfdf' : '#4a5168',
                      textDecoration: f.included ? 'none' : 'none'
                    }}>
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* FAQ / Trust Strip */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '48px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', textAlign: 'center', marginBottom: '32px' }}>
            Frequently Asked Questions
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            {[
              { q: 'Can I cancel anytime?', a: 'Yes. Cancel your subscription at any time. You retain access until the end of your billing period.' },
              { q: 'Is the Free plan really free?', a: 'Absolutely — no credit card required. Upgrade when your project grows beyond the free limits.' },
              { q: 'Do you support ETB (Ethiopian Birr)?', a: 'Yes. FinCon ERP is built for Ethiopian construction operations, with full ETB pricing and ERCA tax compliance.' },
              { q: 'What happens to my data if I downgrade?', a: 'Your data is always safe. If you downgrade beyond plan limits, data is read-only until you upgrade or reduce.' },
            ].map((faq, i) => (
              <div key={i} style={{
                background: 'rgba(20,23,32,0.8)', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '12px', padding: '20px'
              }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>{faq.q}</div>
                <div style={{ fontSize: '13px', color: '#9ba3c0', lineHeight: 1.6 }}>{faq.a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(251,191,36,0.1), rgba(96,165,250,0.06))',
        borderTop: '1px solid rgba(255,255,255,0.06)', padding: '56px 24px', textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '28px', fontWeight: 900, color: '#fff', marginBottom: '12px' }}>
          Ready to take control of your project finances?
        </h2>
        <p style={{ fontSize: '15px', color: '#9ba3c0', marginBottom: '28px' }}>
          Join construction companies across Ethiopia managing their projects on FinCon ERP.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/signup" style={{
            background: 'linear-gradient(135deg,#f59e0b,#fbbf24)', color: '#000',
            padding: '14px 32px', borderRadius: '10px', fontSize: '15px', fontWeight: 800,
            textDecoration: 'none', boxShadow: '0 4px 20px rgba(251,191,36,0.4)'
          }}>Start Free Today →</Link>
          <Link href="/login" style={{
            background: 'rgba(255,255,255,0.06)', color: '#e8eaf0',
            border: '1px solid rgba(255,255,255,0.12)', padding: '14px 32px',
            borderRadius: '10px', fontSize: '15px', fontWeight: 700, textDecoration: 'none'
          }}>Sign In</Link>
        </div>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '24px', textAlign: 'center', fontSize: '12px', color: '#4a5168' }}>
        © {new Date().getFullYear()} FinCon ERP · Construction Finance Platform · All prices in ETB (Ethiopian Birr)
      </div>
    </div>
  )
}
