'use client'

import React, { useState, useEffect } from 'react'
import AppShell from '@/components/AppShell'
import { createClient } from '@/utils/supabase/client'

interface Project { id: string; name: string; contract_value: number }
interface BOQItem { id: string; project_id: string; planned_qty: number; unit_rate: number }
interface BOQActual { boq_item_id: string; actual_qty: number }
interface FuelLog { total_cost: number; log_date: string }
interface EquipmentCost { amount: number; cost_date: string }
interface Payslip { gross_pay: number; net_pay: number; income_tax: number; pension_employee: number; pension_employer: number; period_month: number; period_year: number }
interface PaymentCert { net_amount: number; status: string }

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function ReportsPage() {
  const supabase = createClient()
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState('')
  const [loading, setLoading] = useState(true)

  // Aggregated data
  const [boqBudget, setBoqBudget] = useState(0)
  const [boqActualCost, setBoqActualCost] = useState(0)
  const [fuelCost, setFuelCost] = useState(0)
  const [equipCost, setEquipCost] = useState(0)
  const [payrollCost, setPayrollCost] = useState(0)
  const [payrollTax, setPayrollTax] = useState(0)
  const [certifiedRevenue, setCertifiedRevenue] = useState(0)
  const [monthlyPayroll, setMonthlyPayroll] = useState<Record<string, number>>({})
  const [monthlyFuel, setMonthlyFuel] = useState<Record<string, number>>({})

  useEffect(() => {
    supabase.from('projects').select('id,name,contract_value').eq('status','Active').then(({ data }) => {
      setProjects(data || [])
      if (data && data.length > 0) setSelectedProject(data[0].id)
    })
  }, [])

  useEffect(() => {
    if (selectedProject) loadReportData()
  }, [selectedProject])

  async function loadReportData() {
    setLoading(true)

    // BOQ budget vs actual
    const { data: boqItems } = await supabase.from('boq_items').select('id,planned_qty,unit_rate').eq('project_id', selectedProject)
    const budget = (boqItems || []).reduce((s, i) => s + i.planned_qty * i.unit_rate, 0)
    setBoqBudget(budget)

    if (boqItems && boqItems.length > 0) {
      const { data: actuals } = await supabase.from('boq_actuals').select('boq_item_id,actual_qty')
        .in('boq_item_id', boqItems.map(i => i.id))
      const rateMap = Object.fromEntries(boqItems.map(i => [i.id, i.unit_rate]))
      const actualCost = (actuals || []).reduce((s, a) => s + a.actual_qty * (rateMap[a.boq_item_id] || 0), 0)
      setBoqActualCost(actualCost)
    }

    // Fuel costs (all equipment, all time)
    const { data: fuelLogs } = await supabase.from('fuel_logs').select('total_cost,log_date')
    setFuelCost((fuelLogs || []).reduce((s, l) => s + (l.total_cost || 0), 0))
    const fuelByMonth: Record<string, number> = {}
    ;(fuelLogs || []).forEach(l => {
      const key = l.log_date.slice(0, 7)
      fuelByMonth[key] = (fuelByMonth[key] || 0) + (l.total_cost || 0)
    })
    setMonthlyFuel(fuelByMonth)

    // Equipment maintenance costs
    const { data: eqCosts } = await supabase.from('equipment_costs').select('amount,cost_date')
    setEquipCost((eqCosts || []).reduce((s, c) => s + c.amount, 0))

    // Payroll costs
    const { data: pslips } = await supabase.from('payslips').select('gross_pay,net_pay,income_tax,pension_employee,pension_employer,period_month,period_year')
    setPayrollCost((pslips || []).reduce((s, p) => s + p.gross_pay, 0))
    setPayrollTax((pslips || []).reduce((s, p) => s + p.income_tax, 0))
    const payByMonth: Record<string, number> = {}
    ;(pslips || []).forEach(p => {
      const key = `${p.period_year}-${String(p.period_month).padStart(2,'0')}`
      payByMonth[key] = (payByMonth[key] || 0) + p.gross_pay
    })
    setMonthlyPayroll(payByMonth)

    // Certified revenue from payment certs
    const { data: certs } = await supabase.from('payment_certificates').select('net_amount,status')
      .in('status', ['Certified','Paid'])
    setCertifiedRevenue((certs || []).reduce((s, c) => s + (c.net_amount || 0), 0))

    setLoading(false)
  }

  const project = projects.find(p => p.id === selectedProject)
  const totalCosts = fuelCost + equipCost + payrollCost
  const profit = certifiedRevenue - totalCosts
  const marginPct = certifiedRevenue > 0 ? (profit / certifiedRevenue) * 100 : 0
  const budgetUsedPct = boqBudget > 0 ? (boqActualCost / boqBudget) * 100 : 0

  // Combine months for cash flow chart
  const allMonths = Array.from(new Set([...Object.keys(monthlyPayroll), ...Object.keys(monthlyFuel)])).sort().slice(-6)

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <div className="page-title">📊 Financial Reports</div>
          <div className="page-subtitle">Project P&L · Cost vs Budget · Cash Flow</div>
        </div>
        <div className="flex gap-2">
          <select className="form-control" value={selectedProject} onChange={e => setSelectedProject(e.target.value)} style={{ width: '250px' }}>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={() => window.print()}>🖨 Print</button>
        </div>
      </div>

      <div className="page-body animate-fade">
        {loading ? (
          <div className="empty-state"><div className="animate-pulse text-muted">Loading report data…</div></div>
        ) : (
          <>
            {/* P&L Summary */}
            <div className="stat-grid" style={{ marginBottom: '24px' }}>
              {[
                { label: 'Certified Revenue', value: `ETB ${certifiedRevenue.toLocaleString(undefined, {maximumFractionDigits:0})}`, sub: 'Certified & paid IPCs', icon: '💰', color: 'var(--green-400)' },
                { label: 'Total Costs', value: `ETB ${totalCosts.toLocaleString(undefined, {maximumFractionDigits:0})}`, sub: 'Fuel + Equipment + Payroll', icon: '📉', color: 'var(--red-400)' },
                { label: 'Gross Profit', value: `ETB ${profit.toLocaleString(undefined, {maximumFractionDigits:0})}`, sub: `${marginPct.toFixed(1)}% margin`, icon: '📈', color: profit >= 0 ? 'var(--green-400)' : 'var(--red-400)' },
                { label: 'Contract Value', value: `ETB ${(project?.contract_value || 0).toLocaleString(undefined, {maximumFractionDigits:0})}`, sub: 'Original contract', icon: '📝', color: 'var(--amber-400)' },
              ].map((s, i) => (
                <div key={i} className="stat-card">
                  <div className="stat-card-icon">{s.icon}</div>
                  <div className="stat-value" style={{ color: s.color, fontSize: '18px' }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-sub">{s.sub}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              {/* P&L Statement */}
              <div className="card">
                <div className="card-header"><div className="card-title">Profit & Loss Statement</div></div>
                <table style={{ width: '100%' }}>
                  <tbody>
                    <tr style={{ borderBottom: '2px solid var(--border-subtle)' }}>
                      <td style={{ padding: '10px 0', fontWeight: 700, color: 'var(--green-400)' }}>REVENUE</td>
                      <td />
                    </tr>
                    <tr>
                      <td style={{ padding: '6px 0 6px 12px', fontSize: '13px', color: 'var(--slate-300)' }}>Certified Interim Payments</td>
                      <td style={{ padding: '6px 0', textAlign: 'right', fontFamily: 'monospace', color: 'var(--green-400)' }}>{certifiedRevenue.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                    </tr>
                    <tr style={{ borderBottom: '2px solid var(--border-subtle)', borderTop: '1px solid var(--border-dim)' }}>
                      <td style={{ padding: '10px 0', fontWeight: 700, color: 'var(--red-400)' }}>DIRECT COSTS</td>
                      <td />
                    </tr>
                    {[
                      { label: 'Fuel Costs', value: fuelCost },
                      { label: 'Equipment Maintenance', value: equipCost },
                      { label: 'Employee Payroll (Gross)', value: payrollCost },
                    ].map((row, i) => (
                      <tr key={i}>
                        <td style={{ padding: '6px 0 6px 12px', fontSize: '13px', color: 'var(--slate-300)' }}>{row.label}</td>
                        <td style={{ padding: '6px 0', textAlign: 'right', fontFamily: 'monospace', color: 'var(--red-400)' }}>({row.value.toLocaleString(undefined, {maximumFractionDigits:0})})</td>
                      </tr>
                    ))}
                    <tr style={{ borderTop: '2px solid var(--border-subtle)', background: 'var(--slate-800)' }}>
                      <td style={{ padding: '12px 0 12px 4px', fontWeight: 800, color: '#fff' }}>GROSS PROFIT</td>
                      <td style={{ padding: '12px 0', textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, fontSize: '16px', color: profit >= 0 ? 'var(--green-400)' : 'var(--red-400)' }}>
                        {profit.toLocaleString(undefined, {maximumFractionDigits:0})}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '6px 0 6px 12px', fontSize: '12px', color: 'var(--slate-400)' }}>Profit Margin</td>
                      <td style={{ padding: '6px 0', textAlign: 'right', fontSize: '13px', fontWeight: 700, color: marginPct >= 0 ? 'var(--green-400)' : 'var(--red-400)' }}>
                        {marginPct.toFixed(1)}%
                      </td>
                    </tr>
                    <tr style={{ borderTop: '1px solid var(--border-dim)' }}>
                      <td style={{ padding: '6px 0 6px 12px', fontSize: '12px', color: 'var(--slate-400)' }}>Income Tax Withheld (ERCA)</td>
                      <td style={{ padding: '6px 0', textAlign: 'right', fontFamily: 'monospace', fontSize: '12px', color: 'var(--slate-400)' }}>
                        {payrollTax.toLocaleString(undefined, {maximumFractionDigits:0})}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Cost vs Budget */}
              <div className="card">
                <div className="card-header"><div className="card-title">Cost vs. BOQ Budget</div></div>
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--slate-300)' }}>BOQ Actual Cost</span>
                    <span style={{ fontSize: '13px', fontWeight: 700 }}>ETB {boqActualCost.toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                  </div>
                  <div className="progress-bar" style={{ height: '10px', marginBottom: '4px' }}>
                    <div
                      className={`progress-fill${budgetUsedPct > 100 ? '-red' : budgetUsedPct > 80 ? '' : '-green'}`}
                      style={{ width: `${Math.min(budgetUsedPct, 100)}%` }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--slate-400)' }}>
                    <span>{budgetUsedPct.toFixed(1)}% of BOQ budget used</span>
                    <span>Budget: ETB {boqBudget.toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                  </div>
                </div>
                <div className="divider" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { label: '⛽ Fuel', value: fuelCost, color: 'var(--amber-400)' },
                    { label: '🔧 Equipment Maint.', value: equipCost, color: 'var(--blue-400)' },
                    { label: '👷 Payroll', value: payrollCost, color: 'var(--purple-400)' },
                  ].map((item, i) => (
                    <div key={i}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '13px', color: 'var(--slate-300)' }}>{item.label}</span>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: item.color }}>
                          ETB {item.value.toLocaleString(undefined, {maximumFractionDigits:0})}
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div style={{
                          height: '100%', borderRadius: '999px',
                          background: item.color,
                          width: `${totalCosts > 0 ? (item.value / totalCosts) * 100 : 0}%`,
                          opacity: 0.8, transition: 'width 0.4s ease'
                        }} />
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--slate-500)', marginTop: '2px' }}>
                        {totalCosts > 0 ? ((item.value / totalCosts) * 100).toFixed(1) : 0}% of total costs
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cash Flow — Monthly breakdown */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">Monthly Cash Flow (Last 6 periods)</div>
              </div>
              {allMonths.length === 0 ? (
                <div className="empty-state"><p>No monthly data available yet</p></div>
              ) : (
                <div className="table-wrapper" style={{ border: 'none' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Period</th>
                        <th className="text-right">Fuel Cost (ETB)</th>
                        <th className="text-right">Payroll Cost (ETB)</th>
                        <th className="text-right">Total Outflow (ETB)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allMonths.map(m => {
                        const [y, mo] = m.split('-')
                        const monthFuel = monthlyFuel[m] || 0
                        const monthPay = monthlyPayroll[m] || 0
                        const outflow = monthFuel + monthPay
                        return (
                          <tr key={m}>
                            <td style={{ fontWeight: 600 }}>{MONTHS[parseInt(mo)-1]} {y}</td>
                            <td className="text-right font-mono" style={{ color: 'var(--amber-400)' }}>{monthFuel.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                            <td className="text-right font-mono" style={{ color: 'var(--purple-400)' }}>{monthPay.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                            <td className="text-right font-mono" style={{ color: 'var(--red-400)', fontWeight: 700 }}>{outflow.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                    <tfoot>
                      <tr style={{ background: 'var(--slate-800)', fontWeight: 700 }}>
                        <td style={{ padding: '12px 16px' }}>TOTAL</td>
                        <td className="text-right font-mono" style={{ padding: '12px 16px', color: 'var(--amber-400)' }}>{fuelCost.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                        <td className="text-right font-mono" style={{ padding: '12px 16px', color: 'var(--purple-400)' }}>{payrollCost.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                        <td className="text-right font-mono" style={{ padding: '12px 16px', color: 'var(--red-400)' }}>{(fuelCost + payrollCost).toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}
