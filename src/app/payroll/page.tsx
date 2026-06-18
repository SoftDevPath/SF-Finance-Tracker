'use client'

import React, { useState, useEffect } from 'react'
import AppShell from '@/components/AppShell'
import { createClient } from '@/utils/supabase/client'

interface Employee {
  id: string; emp_code: string; full_name: string; role: string
  daily_rate: number; status: string; hire_date: string
}
interface Timesheet { id: string; employee_id: string; work_date: string; hours_worked: number; overtime_hours: number; is_present: boolean; notes: string }
interface Payslip {
  id: string; employee_id: string; period_month: number; period_year: number
  total_days: number; total_hours: number; overtime_hours: number; gross_pay: number; income_tax: number
  pension_employee: number; pension_employer: number; net_pay: number; status: string
}

// Ethiopian income tax brackets (monthly)
function calcEthiopianTax(gross: number): number {
  if (gross <= 600) return 0
  if (gross <= 1650) return (gross - 600) * 0.10
  if (gross <= 3200) return 105 + (gross - 1650) * 0.15
  if (gross <= 5250) return 337.5 + (gross - 3200) * 0.20
  if (gross <= 7800) return 747.5 + (gross - 5250) * 0.25
  if (gross <= 10900) return 1385 + (gross - 7800) * 0.30
  return 2315 + (gross - 10900) * 0.35
}

function calcPensionEmployee(gross: number) { return gross * 0.07 }
function calcPensionEmployer(gross: number) { return gross * 0.11 }

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function PayrollPage() {
  const supabase = createClient()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [timesheets, setTimesheets] = useState<Timesheet[]>([])
  const [payslips, setPayslips] = useState<Payslip[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [activeTab, setActiveTab] = useState<'employees'|'timesheet'|'payroll'>('employees')
  const [showEmpModal, setShowEmpModal] = useState(false)
  const [showTSModal, setShowTSModal] = useState(false)
  const [showPayslipModal, setShowPayslipModal] = useState<Payslip | null>(null)
  const [period, setPeriod] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear() })
  const [tsDate, setTsDate] = useState(new Date().toISOString().slice(0, 10))
  const [bulkAttendance, setBulkAttendance] = useState<Record<string, { hours: string; overtime: string; present: boolean }>>({})
  const [empForm, setEmpForm] = useState({ emp_code: '', full_name: '', role: '', daily_rate: '', hire_date: new Date().toISOString().slice(0, 10), status: 'Active' })

  useEffect(() => {
    supabase.from('employees').select('*').order('emp_code').then(({ data }) => {
      setEmployees(data || [])
      const init: typeof bulkAttendance = {}
      ;(data || []).forEach(e => { init[e.id] = { hours: '8', overtime: '0', present: true } })
      setBulkAttendance(init)
    })
    loadPayslips()
  }, [])

  useEffect(() => { loadTimesheets() }, [period, tsDate])

  async function loadTimesheets() {
    const { data } = await supabase.from('timesheets').select('*').eq('work_date', tsDate)
    setTimesheets(data || [])
  }

  async function loadPayslips() {
    const { data } = await supabase.from('payslips').select('*').order('period_year', { ascending: false }).order('period_month', { ascending: false })
    setPayslips(data || [])
  }

  async function addEmployee() {
    const { error } = await supabase.from('employees').insert({ ...empForm, daily_rate: parseFloat(empForm.daily_rate) || 0 })
    if (!error) {
      setShowEmpModal(false)
      supabase.from('employees').select('*').order('emp_code').then(({ data }) => setEmployees(data || []))
    }
  }

  async function saveBulkTimesheet() {
    const entries = employees.filter(e => bulkAttendance[e.id]).map(e => ({
      employee_id: e.id,
      work_date: tsDate,
      hours_worked: parseFloat(bulkAttendance[e.id]?.hours || '8'),
      overtime_hours: parseFloat(bulkAttendance[e.id]?.overtime || '0'),
      is_present: bulkAttendance[e.id]?.present ?? true,
    }))
    const { error } = await supabase.from('timesheets').upsert(entries, { onConflict: 'employee_id,work_date' })
    if (!error) { loadTimesheets(); alert(`✅ Timesheet saved for ${tsDate}`) }
  }

  async function generatePayslips() {
    const { month, year } = period
    // Get all timesheets for the month
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`
    const endDate = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`
    const { data: monthSheets } = await supabase.from('timesheets').select('*').gte('work_date', startDate).lte('work_date', endDate)

    const slips = employees.filter(e => e.status === 'Active').map(emp => {
      const empSheets = (monthSheets || []).filter(t => t.employee_id === emp.id && t.is_present)
      const totalDays = empSheets.length
      const totalHours = empSheets.reduce((s, t) => s + (t.hours_worked || 8), 0)
      const totalOT = empSheets.reduce((s, t) => s + (t.overtime_hours || 0), 0)
      const dailyPay = emp.daily_rate * totalDays
      const otPay = (emp.daily_rate / 8) * totalOT * 1.5
      const gross = dailyPay + otPay
      const tax = calcEthiopianTax(gross)
      const penEmp = calcPensionEmployee(gross)
      const penEmpr = calcPensionEmployer(gross)
      const net = gross - tax - penEmp
      return {
        employee_id: emp.id, period_month: month, period_year: year,
        total_days: totalDays, total_hours: totalHours, overtime_hours: totalOT,
        gross_pay: Math.round(gross * 100) / 100,
        income_tax: Math.round(tax * 100) / 100,
        pension_employee: Math.round(penEmp * 100) / 100,
        pension_employer: Math.round(penEmpr * 100) / 100,
        net_pay: Math.round(net * 100) / 100,
        status: 'Draft'
      }
    })
    const { error } = await supabase.from('payslips').upsert(slips, { onConflict: 'employee_id,period_month,period_year' })
    if (!error) { loadPayslips(); setActiveTab('payroll') }
  }

  const empMap = Object.fromEntries(employees.map(e => [e.id, e]))
  const periodPayslips = payslips.filter(p => p.period_month === period.month && p.period_year === period.year)

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <div className="page-title">👷 Employee Payroll</div>
          <div className="page-subtitle">Timesheets · Overtime · Ethiopian tax deductions · Payslips</div>
        </div>
        <div className="flex gap-2 items-center">
          <select className="form-control" value={period.month} onChange={e => setPeriod(p => ({ ...p, month: parseInt(e.target.value) }))}>
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <input type="number" className="form-control" value={period.year} min={2020} max={2030} onChange={e => setPeriod(p => ({ ...p, year: parseInt(e.target.value) }))} style={{ width: '90px' }} />
          <button className="btn btn-primary" onClick={generatePayslips}>⚡ Generate Payslips</button>
        </div>
      </div>

      <div className="page-body animate-fade">
        {/* Summary Stats */}
        <div className="stat-grid">
          {[
            { label: 'Active Employees', value: employees.filter(e => e.status === 'Active').length, icon: '👷', color: 'var(--amber-400)' },
            { label: 'Gross Payroll', value: `ETB ${periodPayslips.reduce((s, p) => s + p.gross_pay, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, icon: '💵', color: 'var(--green-400)' },
            { label: 'Income Tax (total)', value: `ETB ${periodPayslips.reduce((s, p) => s + p.income_tax, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, icon: '🏛️', color: 'var(--red-400)' },
            { label: 'Net Payroll', value: `ETB ${periodPayslips.reduce((s, p) => s + p.net_pay, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, icon: '✅', color: 'var(--blue-400)' },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-card-icon">{s.icon}</div>
              <div className="stat-value" style={{ color: s.color, fontSize: '18px' }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', borderBottom: '1px solid var(--border-dim)' }}>
          {([['employees','👤 Employees'],['timesheet','🗓 Timesheet'],['payroll','📄 Payslips']] as ['employees'|'timesheet'|'payroll', string][]).map(([key, label]) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{
              background: activeTab === key ? 'var(--amber-glow)' : 'none',
              border: 'none', borderBottom: activeTab === key ? '2px solid var(--amber-500)' : '2px solid transparent',
              color: activeTab === key ? 'var(--amber-400)' : 'var(--slate-400)',
              padding: '10px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s'
            }}>{label}</button>
          ))}
          {activeTab === 'employees' && (
            <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto', alignSelf: 'center', marginBottom: '8px' }} onClick={() => setShowEmpModal(true)}>
              + Add Employee
            </button>
          )}
        </div>

        {/* EMPLOYEES TAB */}
        {activeTab === 'employees' && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Code</th><th>Name</th><th>Role</th><th className="text-right">Daily Rate (ETB)</th><th>Hire Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr><td colSpan={6}><div className="empty-state"><p>No employees registered</p></div></td></tr>
                ) : employees.map(emp => (
                  <tr key={emp.id}>
                    <td><span className="font-mono text-amber" style={{ fontSize: '12px' }}>{emp.emp_code}</span></td>
                    <td style={{ fontWeight: 600 }}>{emp.full_name}</td>
                    <td style={{ fontSize: '12px', color: 'var(--slate-300)' }}>{emp.role}</td>
                    <td className="text-right font-mono">{emp.daily_rate.toLocaleString()}</td>
                    <td style={{ fontSize: '12px' }}>{emp.hire_date}</td>
                    <td><span className={`badge ${emp.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>{emp.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TIMESHEET TAB */}
        {activeTab === 'timesheet' && (
          <div className="card">
            <div className="card-header">
              <div className="card-title">Daily Attendance — {tsDate}</div>
              <div className="flex gap-2">
                <input type="date" className="form-control" value={tsDate} onChange={e => setTsDate(e.target.value)} style={{ width: '160px' }} />
                <button className="btn btn-primary" onClick={saveBulkTimesheet}>💾 Save Timesheet</button>
              </div>
            </div>
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Present</th>
                    <th>Employee</th>
                    <th>Role</th>
                    <th className="text-right">Daily Rate</th>
                    <th>Hours</th>
                    <th>Overtime hrs</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.filter(e => e.status === 'Active').map(emp => {
                    const saved = timesheets.find(t => t.employee_id === emp.id)
                    const state = bulkAttendance[emp.id] || { hours: '8', overtime: '0', present: true }
                    return (
                      <tr key={emp.id} style={!state.present ? { opacity: 0.4 } : {}}>
                        <td>
                          <input type="checkbox" checked={state.present}
                            onChange={e => setBulkAttendance(p => ({ ...p, [emp.id]: { ...state, present: e.target.checked } }))}
                            style={{ width: '16px', height: '16px', accentColor: 'var(--amber-500)', cursor: 'pointer' }}
                          />
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{emp.full_name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--slate-400)' }}>{emp.emp_code}</div>
                        </td>
                        <td style={{ fontSize: '12px' }}>{emp.role}</td>
                        <td className="text-right font-mono">{emp.daily_rate.toLocaleString()}</td>
                        <td>
                          <input type="number" min="0" max="24" step="0.5" className="form-control" style={{ width: '70px' }}
                            value={state.hours} disabled={!state.present}
                            onChange={e => setBulkAttendance(p => ({ ...p, [emp.id]: { ...state, hours: e.target.value } }))} />
                        </td>
                        <td>
                          <input type="number" min="0" max="8" step="0.5" className="form-control" style={{ width: '70px' }}
                            value={state.overtime} disabled={!state.present}
                            onChange={e => setBulkAttendance(p => ({ ...p, [emp.id]: { ...state, overtime: e.target.value } }))} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PAYROLL TAB */}
        {activeTab === 'payroll' && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th className="text-right">Days</th>
                  <th className="text-right">OT hrs</th>
                  <th className="text-right">Gross (ETB)</th>
                  <th className="text-right">Income Tax</th>
                  <th className="text-right">Pension (Emp)</th>
                  <th className="text-right">Net Pay</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {periodPayslips.length === 0 ? (
                  <tr>
                    <td colSpan={9}>
                      <div className="empty-state">
                        <div className="empty-state-icon">📄</div>
                        <p>No payslips for {MONTHS[period.month - 1]} {period.year}.<br />Enter timesheets first, then click "Generate Payslips".</p>
                      </div>
                    </td>
                  </tr>
                ) : periodPayslips.map(ps => {
                  const emp = empMap[ps.employee_id]
                  return (
                    <tr key={ps.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{emp?.full_name || '—'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--slate-400)' }}>{emp?.role}</div>
                      </td>
                      <td className="text-right">{ps.total_days}</td>
                      <td className="text-right" style={{ color: 'var(--amber-400)' }}>{ps.overtime_hours.toFixed(1)}</td>
                      <td className="text-right font-mono">{ps.gross_pay.toLocaleString()}</td>
                      <td className="text-right font-mono" style={{ color: 'var(--red-400)' }}>{ps.income_tax.toLocaleString()}</td>
                      <td className="text-right font-mono" style={{ color: 'var(--amber-400)' }}>{ps.pension_employee.toLocaleString()}</td>
                      <td className="text-right font-mono" style={{ color: 'var(--green-400)', fontWeight: 700 }}>{ps.net_pay.toLocaleString()}</td>
                      <td><span className={`badge ${ps.status === 'Paid' ? 'badge-green' : ps.status === 'Finalized' ? 'badge-blue' : 'badge-gray'}`}>{ps.status}</span></td>
                      <td>
                        <button className="btn btn-sm btn-secondary" onClick={() => setShowPayslipModal(ps)}>View</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              {periodPayslips.length > 0 && (
                <tfoot>
                  <tr style={{ background: 'var(--slate-800)', fontWeight: 700 }}>
                    <td colSpan={3} style={{ padding: '12px 16px', color: 'var(--slate-300)' }}>TOTALS</td>
                    <td className="text-right font-mono" style={{ padding: '12px 16px' }}>
                      {periodPayslips.reduce((s, p) => s + p.gross_pay, 0).toLocaleString()}
                    </td>
                    <td className="text-right font-mono" style={{ padding: '12px 16px', color: 'var(--red-400)' }}>
                      {periodPayslips.reduce((s, p) => s + p.income_tax, 0).toLocaleString()}
                    </td>
                    <td className="text-right font-mono" style={{ padding: '12px 16px', color: 'var(--amber-400)' }}>
                      {periodPayslips.reduce((s, p) => s + p.pension_employee, 0).toLocaleString()}
                    </td>
                    <td className="text-right font-mono" style={{ padding: '12px 16px', color: 'var(--green-400)' }}>
                      {periodPayslips.reduce((s, p) => s + p.net_pay, 0).toLocaleString()}
                    </td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>

      {/* Add Employee Modal */}
      {showEmpModal && (
        <div className="modal-overlay" onClick={() => setShowEmpModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add Employee</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Emp Code *</label><input className="form-control" placeholder="EMP-011" value={empForm.emp_code} onChange={e => setEmpForm(p => ({ ...p, emp_code: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={empForm.status} onChange={e => setEmpForm(p => ({ ...p, status: e.target.value }))}>{['Active','Inactive','Terminated'].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-group mb-4"><label className="form-label">Full Name *</label><input className="form-control" placeholder="Full name" value={empForm.full_name} onChange={e => setEmpForm(p => ({ ...p, full_name: e.target.value }))} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Role *</label><input className="form-control" placeholder="e.g. Machine Operator" value={empForm.role} onChange={e => setEmpForm(p => ({ ...p, role: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Daily Rate (ETB)</label><input type="number" className="form-control" value={empForm.daily_rate} onChange={e => setEmpForm(p => ({ ...p, daily_rate: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Hire Date</label><input type="date" className="form-control" value={empForm.hire_date} onChange={e => setEmpForm(p => ({ ...p, hire_date: e.target.value }))} /></div>
            </div>
            <div className="flex gap-2 mt-2"><button className="btn btn-primary" onClick={addEmployee}>Save Employee</button><button className="btn btn-secondary" onClick={() => setShowEmpModal(false)}>Cancel</button></div>
          </div>
        </div>
      )}

      {/* Payslip Detail Modal */}
      {showPayslipModal && (
        <div className="modal-overlay" onClick={() => setShowPayslipModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            {(() => {
              const ps = showPayslipModal
              const emp = empMap[ps.employee_id]
              return (
                <>
                  <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border-dim)', paddingBottom: '16px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '20px', marginBottom: '4px' }}>👷</div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>FinCon ERP</div>
                    <div style={{ fontSize: '12px', color: 'var(--slate-400)' }}>PAYSLIP — {MONTHS[ps.period_month - 1]} {ps.period_year}</div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontWeight: 700, fontSize: '16px', color: '#fff' }}>{emp?.full_name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--slate-400)' }}>{emp?.emp_code} · {emp?.role}</div>
                  </div>
                  {[
                    { label: 'Days Worked', value: ps.total_days },
                    { label: 'Overtime Hours', value: `${ps.overtime_hours.toFixed(1)} hrs` },
                    { label: 'Gross Pay', value: `ETB ${ps.gross_pay.toLocaleString()}`, color: 'var(--green-400)', bold: true },
                  ].map((r, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-dim)' }}>
                      <span style={{ fontSize: '13px', color: 'var(--slate-400)' }}>{r.label}</span>
                      <span style={{ fontSize: '13px', fontWeight: r.bold ? 700 : 500, color: r.color || '#fff' }}>{r.value}</span>
                    </div>
                  ))}
                  <div style={{ background: 'var(--slate-800)', borderRadius: '8px', padding: '12px', margin: '12px 0' }}>
                    <div style={{ fontSize: '11px', color: 'var(--slate-400)', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase' }}>Deductions</div>
                    {[
                      { label: 'Income Tax (ERCA)', value: ps.income_tax, color: 'var(--red-400)' },
                      { label: 'Employee Pension (7%)', value: ps.pension_employee, color: 'var(--amber-400)' },
                    ].map((d, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '13px', color: 'var(--slate-300)' }}>{d.label}</span>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: d.color }}>− ETB {d.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderTop: '2px solid var(--border-subtle)' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: '#fff' }}>NET PAY</span>
                    <span style={{ fontSize: '18px', fontWeight: 900, color: 'var(--green-400)' }}>ETB {ps.net_pay.toLocaleString()}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--slate-500)', textAlign: 'center', marginTop: '8px' }}>
                    Employer Pension (11%): ETB {ps.pension_employer.toLocaleString()} · Not deducted from employee
                  </div>
                  <button className="btn btn-secondary w-full" style={{ marginTop: '16px', justifyContent: 'center' }} onClick={() => setShowPayslipModal(null)}>Close</button>
                </>
              )
            })()}
          </div>
        </div>
      )}
    </AppShell>
  )
}
