'use client'

import React, { useState, useEffect, useRef } from 'react'
import AppShell from '@/components/AppShell'
import { createClient } from '@/utils/supabase/client'

interface Project { id: string; name: string }
interface BOQItem {
  id: string
  project_id: string
  item_code: string
  description: string
  unit: string
  planned_qty: number
  unit_rate: number
  actual_qty?: number
  variance_pct?: number
}

function parseCSV(text: string): Array<{ code: string; description: string; unit: string; qty: number; rate: number }> {
  const lines = text.trim().split('\n').slice(1) // skip header
  return lines.map(line => {
    const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''))
    return {
      code: cols[0] || '',
      description: cols[1] || '',
      unit: cols[2] || 'm3',
      qty: parseFloat(cols[3]) || 0,
      rate: parseFloat(cols[4]) || 0,
    }
  }).filter(r => r.code && r.description)
}

export default function BOQPage() {
  const supabase = createClient()
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState('')
  const [items, setItems] = useState<BOQItem[]>([])
  const [loading, setLoading] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showActualModal, setShowActualModal] = useState<BOQItem | null>(null)
  const [form, setForm] = useState({ item_code: '', description: '', unit: 'm3', planned_qty: '', unit_rate: '' })
  const [actualForm, setActualForm] = useState({ actual_qty: '', entry_date: new Date().toISOString().slice(0,10), notes: '' })
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    supabase.from('projects').select('id,name').eq('status','Active').then(({ data }) => {
      if (data && data.length > 0) {
        setProjects(data)
        setSelectedProject(data[0].id)
      }
    })
  }, [])

  useEffect(() => {
    if (selectedProject) loadBOQ()
  }, [selectedProject])

  async function loadBOQ() {
    setLoading(true)
    const { data: boqData } = await supabase.from('boq_items').select('*').eq('project_id', selectedProject).order('item_code')
    if (!boqData) { setLoading(false); return }

    // Load actuals
    const itemIds = boqData.map(i => i.id)
    const enriched: BOQItem[] = await Promise.all(boqData.map(async (item) => {
      const { data: actuals } = await supabase.from('boq_actuals').select('actual_qty').eq('boq_item_id', item.id)
      const totalActual = (actuals || []).reduce((s, a) => s + (a.actual_qty || 0), 0)
      const variance = item.planned_qty > 0 ? ((totalActual - item.planned_qty) / item.planned_qty) * 100 : 0
      return { ...item, actual_qty: totalActual, variance_pct: variance }
    }))
    setItems(enriched)
    setLoading(false)
  }

  async function addItem() {
    if (!form.item_code || !form.description) return
    const { error } = await supabase.from('boq_items').insert({
      project_id: selectedProject,
      item_code: form.item_code,
      description: form.description,
      unit: form.unit,
      planned_qty: parseFloat(form.planned_qty) || 0,
      unit_rate: parseFloat(form.unit_rate) || 0,
    })
    if (!error) { setShowAddModal(false); setForm({ item_code: '', description: '', unit: 'm3', planned_qty: '', unit_rate: '' }); loadBOQ() }
  }

  async function addActual() {
    if (!showActualModal || !actualForm.actual_qty) return
    const { error } = await supabase.from('boq_actuals').insert({
      boq_item_id: showActualModal.id,
      actual_qty: parseFloat(actualForm.actual_qty),
      entry_date: actualForm.entry_date,
      notes: actualForm.notes,
    })
    if (!error) { setShowActualModal(null); setActualForm({ actual_qty: '', entry_date: new Date().toISOString().slice(0,10), notes: '' }); loadBOQ() }
  }

  async function importCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !selectedProject) return
    const text = await file.text()
    const rows = parseCSV(text)
    if (rows.length === 0) { setMsg('No valid rows found. Ensure CSV has: Code,Description,Unit,PlannedQty,UnitRate'); return }
    const inserts = rows.map(r => ({
      project_id: selectedProject,
      item_code: r.code,
      description: r.description,
      unit: r.unit,
      planned_qty: r.qty,
      unit_rate: r.rate,
    }))
    const { error } = await supabase.from('boq_items').insert(inserts)
    if (!error) { setMsg(`✅ Imported ${rows.length} BOQ items`); loadBOQ() }
    else setMsg('❌ Import failed: ' + error.message)
    e.target.value = ''
  }

  const varBadge = (v: number) => {
    if (Math.abs(v) <= 10) return <span className="badge badge-green">{v >= 0 ? '+' : ''}{v.toFixed(1)}%</span>
    if (Math.abs(v) <= 20) return <span className="badge badge-amber">{v >= 0 ? '+' : ''}{v.toFixed(1)}%</span>
    return <span className="badge badge-red">{v >= 0 ? '+' : ''}{v.toFixed(1)}%</span>
  }

  const totalPlanned = items.reduce((s, i) => s + i.planned_qty * i.unit_rate, 0)
  const totalActual = items.reduce((s, i) => s + (i.actual_qty || 0) * i.unit_rate, 0)
  const alertItems = items.filter(i => Math.abs(i.variance_pct || 0) > 10)

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <div className="page-title">📋 BOQ Management</div>
          <div className="page-subtitle">Bill of Quantities — Planned vs. Actual tracking</div>
        </div>
        <div className="flex gap-2">
          <select
            className="form-control"
            value={selectedProject}
            onChange={e => setSelectedProject(e.target.value)}
            style={{ width: '240px' }}
          >
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={importCSV} />
          <button className="btn btn-secondary" onClick={() => fileRef.current?.click()}>⬆ Import CSV</button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add Item</button>
        </div>
      </div>

      <div className="page-body animate-fade">
        {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        {/* CSV format hint */}
        <div className="alert alert-warn" style={{ fontSize: '12px', marginBottom: '16px' }}>
          📌 CSV format: <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 6px', borderRadius: '4px' }}>Code,Description,Unit,PlannedQty,UnitRate</code> — first row is skipped as header
        </div>

        {/* Summary Cards */}
        <div className="stat-grid" style={{ marginBottom: '20px' }}>
          <div className="stat-card">
            <div className="stat-label">Total BOQ Items</div>
            <div className="stat-value">{items.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Planned Budget (ETB)</div>
            <div className="stat-value text-amber" style={{ fontSize: '20px' }}>{totalPlanned.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Actual Cost (ETB)</div>
            <div className="stat-value text-green" style={{ fontSize: '20px' }}>{totalActual.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">⚠ Variance Alerts</div>
            <div className="stat-value text-red">{alertItems.length}</div>
            <div className="stat-sub">Items with &gt;10% variance</div>
          </div>
        </div>

        {/* Variance Alerts Banner */}
        {alertItems.length > 0 && (
          <div className="card" style={{ borderColor: 'rgba(248,113,113,0.3)', background: 'rgba(239,68,68,0.05)', marginBottom: '20px' }}>
            <div className="card-header">
              <div className="card-title text-red">⚠ Variance Alerts ({alertItems.length} items exceed 10% threshold)</div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {alertItems.map(item => (
                <div key={item.id} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '8px 14px', fontSize: '12px' }}>
                  <span style={{ color: 'var(--red-400)', fontWeight: 700 }}>{item.item_code}</span>
                  <span style={{ color: 'var(--slate-300)', marginLeft: '6px' }}>{item.description.slice(0, 30)}...</span>
                  <span style={{ color: 'var(--red-400)', marginLeft: '8px', fontWeight: 700 }}>
                    {(item.variance_pct || 0) >= 0 ? '+' : ''}{(item.variance_pct || 0).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOQ Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="card-header" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-dim)' }}>
            <div className="card-title">BOQ Line Items</div>
            <div className="text-sm text-muted">{items.length} items</div>
          </div>
          {loading ? (
            <div className="empty-state"><div className="animate-pulse">Loading BOQ data…</div></div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <p>No BOQ items yet. Add items manually or import a CSV file.</p>
            </div>
          ) : (
            <div className="table-wrapper" style={{ borderRadius: 0, border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Description</th>
                    <th>Unit</th>
                    <th className="text-right">Planned Qty</th>
                    <th className="text-right">Actual Qty</th>
                    <th className="text-right">Unit Rate (ETB)</th>
                    <th className="text-right">Planned Value</th>
                    <th>Variance</th>
                    <th>Progress</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => {
                    const progress = item.planned_qty > 0 ? Math.min(((item.actual_qty || 0) / item.planned_qty) * 100, 150) : 0
                    const isAlert = Math.abs(item.variance_pct || 0) > 10
                    return (
                      <tr key={item.id} style={isAlert ? { background: 'rgba(239,68,68,0.03)' } : {}}>
                        <td><span className="font-mono" style={{ color: 'var(--amber-400)', fontSize: '12px' }}>{item.item_code}</span></td>
                        <td style={{ maxWidth: '260px' }}>{item.description}</td>
                        <td><span className="badge badge-gray">{item.unit}</span></td>
                        <td className="text-right font-mono">{item.planned_qty.toLocaleString()}</td>
                        <td className="text-right font-mono">{(item.actual_qty || 0).toLocaleString()}</td>
                        <td className="text-right font-mono">{item.unit_rate.toLocaleString()}</td>
                        <td className="text-right font-mono" style={{ color: 'var(--amber-400)' }}>
                          {(item.planned_qty * item.unit_rate).toLocaleString()}
                        </td>
                        <td>{varBadge(item.variance_pct || 0)}</td>
                        <td style={{ minWidth: '100px' }}>
                          <div className="progress-bar">
                            <div
                              className={`progress-fill${progress > 110 ? '-red' : progress > 100 ? '' : '-green'}`}
                              style={{ width: `${Math.min(progress, 100)}%` }}
                            />
                          </div>
                          <div style={{ fontSize: '10px', color: 'var(--slate-400)', marginTop: '3px' }}>{progress.toFixed(0)}%</div>
                        </td>
                        <td>
                          <button className="btn btn-sm btn-secondary" onClick={() => setShowActualModal(item)}>
                            + Actual
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add BOQ Item</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Item Code *</label>
                <input className="form-control" placeholder="e.g. EW-001" value={form.item_code} onChange={e => setForm(p => ({ ...p, item_code: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select className="form-control" value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}>
                  {['m3', 'm2', 'm', 'ton', 'kg', 'ls', 'no', 'hr'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group mb-4">
              <label className="form-label">Description *</label>
              <input className="form-control" placeholder="e.g. Earthworks — cut to spoil" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Planned Quantity</label>
                <input type="number" className="form-control" placeholder="0" value={form.planned_qty} onChange={e => setForm(p => ({ ...p, planned_qty: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit Rate (ETB)</label>
                <input type="number" className="form-control" placeholder="0.00" value={form.unit_rate} onChange={e => setForm(p => ({ ...p, unit_rate: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-2" style={{ marginTop: '8px' }}>
              <button className="btn btn-primary" onClick={addItem}>Save Item</button>
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Actual Modal */}
      {showActualModal && (
        <div className="modal-overlay" onClick={() => setShowActualModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Record Actual Quantity</div>
            <div className="card" style={{ marginBottom: '16px', background: 'var(--slate-750)' }}>
              <div style={{ fontSize: '12px', color: 'var(--slate-400)' }}>BOQ Item</div>
              <div style={{ fontWeight: 700, color: '#fff' }}>{showActualModal.item_code} — {showActualModal.description}</div>
              <div style={{ fontSize: '12px', color: 'var(--amber-400)', marginTop: '4px' }}>
                Planned: {showActualModal.planned_qty.toLocaleString()} {showActualModal.unit} | 
                Already entered: {(showActualModal.actual_qty || 0).toLocaleString()} {showActualModal.unit}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Actual Quantity ({showActualModal.unit})</label>
                <input type="number" className="form-control" placeholder="0" value={actualForm.actual_qty} onChange={e => setActualForm(p => ({ ...p, actual_qty: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Entry Date</label>
                <input type="date" className="form-control" value={actualForm.entry_date} onChange={e => setActualForm(p => ({ ...p, entry_date: e.target.value }))} />
              </div>
            </div>
            <div className="form-group mb-4">
              <label className="form-label">Notes</label>
              <input className="form-control" placeholder="Optional notes" value={actualForm.notes} onChange={e => setActualForm(p => ({ ...p, notes: e.target.value }))} />
            </div>
            <div className="flex gap-2">
              <button className="btn btn-primary" onClick={addActual}>Save Entry</button>
              <button className="btn btn-secondary" onClick={() => setShowActualModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
