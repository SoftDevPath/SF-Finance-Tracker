'use client'

import React, { useState, useEffect } from 'react'
import AppShell from '@/components/AppShell'
import { createClient } from '@/utils/supabase/client'

interface Equipment { id: string; asset_code: string; name: string; category: string; status: string }
interface FuelLog {
  id: string; equipment_id: string; log_date: string; liters: number
  cost_per_liter: number; total_cost: number; odometer_km: number; notes: string
}

export default function FuelPage() {
  const supabase = createClient()
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [logs, setLogs] = useState<FuelLog[]>([])
  const [selectedEqId, setSelectedEqId] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    equipment_id: '',
    log_date: new Date().toISOString().slice(0, 10),
    liters: '',
    cost_per_liter: '120',
    odometer_km: '',
    notes: ''
  })

  useEffect(() => {
    supabase.from('equipment').select('id,asset_code,name,category,status').order('asset_code').then(({ data }) => {
      setEquipment(data || [])
      if (data && data.length > 0) setForm(p => ({ ...p, equipment_id: data[0].id }))
    })
    loadLogs()
  }, [])

  async function loadLogs() {
    const { data } = await supabase.from('fuel_logs').select('*').order('log_date', { ascending: false }).limit(200)
    setLogs(data || [])
  }

  async function addLog() {
    const { error } = await supabase.from('fuel_logs').insert({
      equipment_id: form.equipment_id,
      log_date: form.log_date,
      liters: parseFloat(form.liters) || 0,
      cost_per_liter: parseFloat(form.cost_per_liter) || 0,
      odometer_km: form.odometer_km ? parseFloat(form.odometer_km) : null,
      notes: form.notes || null,
    })
    if (!error) {
      setShowModal(false)
      setForm(p => ({ ...p, liters: '', odometer_km: '', notes: '' }))
      loadLogs()
    }
  }

  const filteredLogs = selectedEqId === 'all' ? logs : logs.filter(l => l.equipment_id === selectedEqId)

  const totalLiters = filteredLogs.reduce((s, l) => s + l.liters, 0)
  const totalCost = filteredLogs.reduce((s, l) => s + (l.total_cost || 0), 0)
  const avgCPL = totalLiters > 0 ? totalCost / totalLiters : 0

  // Consumption by equipment
  const byEquipment = equipment.map(eq => {
    const eqLogs = logs.filter(l => l.equipment_id === eq.id)
    return {
      ...eq,
      totalLiters: eqLogs.reduce((s, l) => s + l.liters, 0),
      totalCost: eqLogs.reduce((s, l) => s + (l.total_cost || 0), 0),
      logCount: eqLogs.length,
    }
  }).filter(e => e.totalLiters > 0).sort((a, b) => b.totalLiters - a.totalLiters)

  const maxLiters = Math.max(...byEquipment.map(e => e.totalLiters), 1)

  const eqMap = Object.fromEntries(equipment.map(e => [e.id, e]))

  // Group logs by date for trend
  const byDate: Record<string, { liters: number; cost: number }> = {}
  filteredLogs.forEach(l => {
    if (!byDate[l.log_date]) byDate[l.log_date] = { liters: 0, cost: 0 }
    byDate[l.log_date].liters += l.liters
    byDate[l.log_date].cost += l.total_cost || 0
  })
  const trendDates = Object.keys(byDate).sort().slice(-14)
  const maxDayLiters = Math.max(...trendDates.map(d => byDate[d].liters), 1)

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <div className="page-title">⛽ Fuel Management</div>
          <div className="page-subtitle">Daily fuel logs, cost tracking, and consumption analysis</div>
        </div>
        <div className="flex gap-2">
          <select className="form-control" value={selectedEqId} onChange={e => setSelectedEqId(e.target.value)} style={{ width: '220px' }}>
            <option value="all">All Equipment</option>
            {equipment.map(e => <option key={e.id} value={e.id}>{e.asset_code} — {e.name}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Log Fuel</button>
        </div>
      </div>

      <div className="page-body animate-fade">
        {/* KPIs */}
        <div className="stat-grid">
          {[
            { label: 'Total Liters', value: `${totalLiters.toLocaleString(undefined, { maximumFractionDigits: 0 })} L`, sub: 'Selected period', icon: '⛽', color: 'var(--amber-400)' },
            { label: 'Total Fuel Cost', value: `ETB ${totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, sub: 'All logs', icon: '💰', color: 'var(--red-400)' },
            { label: 'Avg Cost / Liter', value: `ETB ${avgCPL.toFixed(2)}`, sub: 'Weighted average', icon: '📉', color: 'var(--blue-400)' },
            { label: 'Log Entries', value: filteredLogs.length, sub: 'Total records', icon: '📋', color: 'var(--green-400)' },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-card-icon">{s.icon}</div>
              <div className="stat-value" style={{ color: s.color, fontSize: '20px' }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '20px', marginBottom: '24px' }}>
          {/* Consumption by Equipment (bar chart via CSS) */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Fuel by Equipment</div>
              <div className="text-xs text-muted">Top consumers</div>
            </div>
            {byEquipment.length === 0 ? (
              <div className="empty-state"><p>No fuel logs yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
                {byEquipment.slice(0, 12).map(eq => (
                  <div key={eq.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <div>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--amber-400)' }}>{eq.asset_code}</span>
                        <span style={{ fontSize: '11px', color: 'var(--slate-400)', marginLeft: '6px' }}>{eq.category}</span>
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>{eq.totalLiters.toFixed(0)} L</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${(eq.totalLiters / maxLiters) * 100}%` }} />
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--slate-400)', marginTop: '2px' }}>
                      ETB {eq.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })} · {eq.logCount} logs
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 14-day trend */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Daily Consumption Trend</div>
              <div className="text-xs text-muted">Last 14 days with entries</div>
            </div>
            {trendDates.length === 0 ? (
              <div className="empty-state"><p>No trend data available</p></div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '180px', padding: '8px 0' }}>
                {trendDates.map(date => {
                  const pct = (byDate[date].liters / maxDayLiters) * 100
                  return (
                    <div key={date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}>
                      <div style={{ fontSize: '9px', color: 'var(--slate-400)', writingMode: 'vertical-rl', transform: 'rotate(180deg)', marginBottom: '2px' }}>
                        {byDate[date].liters.toFixed(0)}L
                      </div>
                      <div style={{
                        width: '100%', borderRadius: '4px 4px 0 0',
                        background: 'linear-gradient(to top, var(--amber-500), var(--amber-400))',
                        height: `${Math.max(pct, 4)}%`,
                        transition: 'height 0.4s ease',
                        minHeight: '4px',
                        opacity: 0.85
                      }} title={`${date}: ${byDate[date].liters.toFixed(0)}L`} />
                      <div style={{ fontSize: '8px', color: 'var(--slate-500)', transform: 'rotate(-45deg)', transformOrigin: 'center', marginTop: '2px', whiteSpace: 'nowrap' }}>
                        {date.slice(5)}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Fuel Logs Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="card-header" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-dim)' }}>
            <div className="card-title">Fuel Log Entries</div>
            <div className="text-sm text-muted">{filteredLogs.length} records</div>
          </div>
          <div className="table-wrapper" style={{ borderRadius: 0, border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Equipment</th>
                  <th className="text-right">Liters</th>
                  <th className="text-right">ETB/Liter</th>
                  <th className="text-right">Total Cost (ETB)</th>
                  <th>Odometer (km)</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr><td colSpan={7}><div className="empty-state"><p>No fuel logs. Click "+ Log Fuel" to add entries.</p></div></td></tr>
                ) : filteredLogs.map(log => {
                  const eq = eqMap[log.equipment_id]
                  return (
                    <tr key={log.id}>
                      <td className="font-mono" style={{ fontSize: '12px' }}>{log.log_date}</td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '13px' }}>{eq?.asset_code || '—'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--slate-400)' }}>{eq?.name}</div>
                      </td>
                      <td className="text-right font-mono text-amber">{log.liters.toFixed(1)}</td>
                      <td className="text-right font-mono">{log.cost_per_liter.toFixed(2)}</td>
                      <td className="text-right font-mono" style={{ color: 'var(--red-400)', fontWeight: 700 }}>
                        {(log.total_cost || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </td>
                      <td className="font-mono" style={{ fontSize: '12px' }}>{log.odometer_km || '—'}</td>
                      <td style={{ fontSize: '12px', color: 'var(--slate-400)' }}>{log.notes || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Log Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Log Fuel Entry</div>
            <div className="form-group mb-4">
              <label className="form-label">Equipment *</label>
              <select className="form-control" value={form.equipment_id} onChange={e => setForm(p => ({ ...p, equipment_id: e.target.value }))}>
                {equipment.map(e => <option key={e.id} value={e.id}>{e.asset_code} — {e.name}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Date</label>
                <input type="date" className="form-control" value={form.log_date} onChange={e => setForm(p => ({ ...p, log_date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Liters *</label>
                <input type="number" step="0.1" className="form-control" placeholder="0.0" value={form.liters} onChange={e => setForm(p => ({ ...p, liters: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Cost per Liter (ETB)</label>
                <input type="number" step="0.01" className="form-control" value={form.cost_per_liter} onChange={e => setForm(p => ({ ...p, cost_per_liter: e.target.value }))} />
              </div>
            </div>
            {form.liters && form.cost_per_liter && (
              <div className="alert alert-warn" style={{ marginBottom: '12px' }}>
                💰 Total: <strong>ETB {(parseFloat(form.liters) * parseFloat(form.cost_per_liter)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Odometer (km)</label>
                <input type="number" className="form-control" placeholder="Optional" value={form.odometer_km} onChange={e => setForm(p => ({ ...p, odometer_km: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <input className="form-control" placeholder="Optional" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-2 mt-2">
              <button className="btn btn-primary" onClick={addLog}>Save Log</button>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
