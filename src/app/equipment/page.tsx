'use client'

import React, { useState, useEffect } from 'react'
import AppShell from '@/components/AppShell'
import { createClient } from '@/utils/supabase/client'

interface Equipment {
  id: string; asset_code: string; name: string; category: string; model: string
  year_of_manufacture: number; purchase_cost: number; daily_depreciation: number; status: string
}

interface EquipmentCost {
  id: string; equipment_id: string; cost_date: string; cost_type: string; amount: number; notes: string
}

const CATEGORY_ICON: Record<string, string> = { Excavator: '🔧', 'Dump Truck': '🚛', Loader: '🏗️', Grader: '🛤️', Compactor: '🛞', Other: '⚙️' }
const STATUS_BADGE: Record<string, string> = { Active: 'badge-green', 'Under Maintenance': 'badge-amber', Idle: 'badge-gray', Disposed: 'badge-red' }

export default function EquipmentPage() {
  const supabase = createClient()
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [costs, setCosts] = useState<EquipmentCost[]>([])
  const [selectedEq, setSelectedEq] = useState<Equipment | null>(null)
  const [filterCategory, setFilterCategory] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showCostModal, setShowCostModal] = useState(false)
  const [form, setForm] = useState({ asset_code: '', name: '', category: 'Excavator', model: '', year_of_manufacture: new Date().getFullYear().toString(), purchase_cost: '', daily_depreciation: '', status: 'Active' })
  const [costForm, setCostForm] = useState({ cost_date: new Date().toISOString().slice(0, 10), cost_type: 'Maintenance', amount: '', notes: '' })

  useEffect(() => { loadEquipment() }, [])
  useEffect(() => {
    if (selectedEq) {
      supabase.from('equipment_costs').select('*').eq('equipment_id', selectedEq.id).order('cost_date', { ascending: false }).then(({ data }) => setCosts(data || []))
    }
  }, [selectedEq])

  async function loadEquipment() {
    const { data } = await supabase.from('equipment').select('*').order('asset_code')
    setEquipment(data || [])
  }

  async function addEquipment() {
    const { error } = await supabase.from('equipment').insert({
      ...form,
      year_of_manufacture: parseInt(form.year_of_manufacture),
      purchase_cost: parseFloat(form.purchase_cost) || 0,
      daily_depreciation: parseFloat(form.daily_depreciation) || 0,
    })
    if (!error) { setShowAddModal(false); loadEquipment() }
  }

  async function addCost() {
    if (!selectedEq) return
    const { error } = await supabase.from('equipment_costs').insert({
      equipment_id: selectedEq.id, ...costForm, amount: parseFloat(costForm.amount) || 0,
    })
    if (!error) {
      setShowCostModal(false)
      supabase.from('equipment_costs').select('*').eq('equipment_id', selectedEq.id).order('cost_date', { ascending: false }).then(({ data }) => setCosts(data || []))
    }
  }

  const filtered = equipment.filter(e =>
    (filterCategory === 'All' || e.category === filterCategory) &&
    (filterStatus === 'All' || e.status === filterStatus)
  )

  const activeCount = equipment.filter(e => e.status === 'Active').length
  const maintCount = equipment.filter(e => e.status === 'Under Maintenance').length
  const totalValue = equipment.reduce((s, e) => s + e.purchase_cost, 0)
  const totalDailyDepreciation = equipment.filter(e => e.status === 'Active').reduce((s, e) => s + e.daily_depreciation, 0)

  const totalCosts = costs.reduce((s, c) => s + c.amount, 0)

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <div className="page-title">🚜 Machinery & Equipment</div>
          <div className="page-subtitle">Asset register — 8 Excavators · 12 Dump Trucks · 4 Loaders</div>
        </div>
        <div className="flex gap-2">
          <select className="form-control" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
            {['All', 'Excavator', 'Dump Truck', 'Loader', 'Grader', 'Compactor', 'Other'].map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="form-control" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            {['All', 'Active', 'Under Maintenance', 'Idle', 'Disposed'].map(s => <option key={s}>{s}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add Asset</button>
        </div>
      </div>

      <div className="page-body animate-fade">
        {/* KPIs */}
        <div className="stat-grid">
          {[
            { label: 'Total Fleet', value: equipment.length, sub: `${filterCategory !== 'All' ? filtered.length + ' filtered' : 'All assets'}`, icon: '🚜', color: 'var(--amber-400)' },
            { label: 'Active', value: activeCount, sub: `${Math.round((activeCount / Math.max(equipment.length, 1)) * 100)}% utilization`, icon: '✅', color: 'var(--green-400)' },
            { label: 'Under Maintenance', value: maintCount, sub: 'Awaiting repair', icon: '🔧', color: 'var(--amber-400)' },
            { label: 'Fleet Asset Value', value: `ETB ${(totalValue / 1e6).toFixed(1)}M`, sub: `Daily depreciation: ETB ${totalDailyDepreciation.toLocaleString()}`, icon: '💰', color: 'var(--blue-400)' },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-card-icon">{s.icon}</div>
              <div className="stat-value" style={{ color: s.color, fontSize: '24px' }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '24px' }}>
          {/* Equipment Table */}
          <div style={{ flex: 1 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Asset Code</th>
                    <th>Name & Model</th>
                    <th>Category</th>
                    <th>Year</th>
                    <th className="text-right">Purchase Cost (ETB)</th>
                    <th className="text-right">Daily Depr. (ETB)</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8}><div className="empty-state"><p>No equipment matching filters</p></div></td></tr>
                  ) : filtered.map(eq => (
                    <tr key={eq.id} style={selectedEq?.id === eq.id ? { background: 'rgba(251,191,36,0.04)' } : {}}>
                      <td><span className="font-mono text-amber" style={{ fontSize: '12px' }}>{eq.asset_code}</span></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{eq.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--slate-400)' }}>{eq.model}</div>
                      </td>
                      <td>
                        <span style={{ fontSize: '13px' }}>{CATEGORY_ICON[eq.category] || '⚙️'} {eq.category}</span>
                      </td>
                      <td>{eq.year_of_manufacture}</td>
                      <td className="text-right font-mono">{eq.purchase_cost.toLocaleString()}</td>
                      <td className="text-right font-mono" style={{ color: 'var(--red-400)' }}>{eq.daily_depreciation.toLocaleString()}</td>
                      <td><span className={`badge ${STATUS_BADGE[eq.status] || 'badge-gray'}`}>{eq.status}</span></td>
                      <td>
                        <button className="btn btn-sm btn-secondary" onClick={() => { setSelectedEq(eq) }}>
                          Costs
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cost Detail Panel */}
          {selectedEq && (
            <div style={{ width: '320px', flexShrink: 0 }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">{selectedEq.name}</div>
                    <div className="card-sub">{selectedEq.asset_code} · {selectedEq.category}</div>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => setShowCostModal(true)}>+ Cost</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                  <div style={{ background: 'var(--slate-800)', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--slate-400)', fontWeight: 700, textTransform: 'uppercase' }}>Total Costs</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--red-400)', marginTop: '4px' }}>ETB {totalCosts.toLocaleString()}</div>
                  </div>
                  <div style={{ background: 'var(--slate-800)', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--slate-400)', fontWeight: 700, textTransform: 'uppercase' }}>Status</div>
                    <div style={{ marginTop: '4px' }}><span className={`badge ${STATUS_BADGE[selectedEq.status] || 'badge-gray'}`}>{selectedEq.status}</span></div>
                  </div>
                </div>
                <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
                  {costs.length === 0 ? (
                    <div className="empty-state"><p>No costs recorded</p></div>
                  ) : costs.map(c => (
                    <div key={c.id} style={{ borderBottom: '1px solid var(--border-dim)', paddingBottom: '10px', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>{c.cost_type}</span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--red-400)' }}>ETB {c.amount.toLocaleString()}</span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--slate-400)' }}>{c.cost_date} {c.notes && `· ${c.notes}`}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Equipment Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Register New Asset</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Asset Code *</label><input className="form-control" placeholder="EX-009" value={form.asset_code} onChange={e => setForm(p => ({ ...p, asset_code: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Category</label><select className="form-control" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>{['Excavator','Dump Truck','Loader','Grader','Compactor','Other'].map(c => <option key={c}>{c}</option>)}</select></div>
            </div>
            <div className="form-group mb-4"><label className="form-label">Asset Name *</label><input className="form-control" placeholder="e.g. Excavator Unit 9" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Model</label><input className="form-control" placeholder="e.g. Komatsu PC400" value={form.model} onChange={e => setForm(p => ({ ...p, model: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Year</label><input type="number" className="form-control" value={form.year_of_manufacture} onChange={e => setForm(p => ({ ...p, year_of_manufacture: e.target.value }))} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Purchase Cost (ETB)</label><input type="number" className="form-control" value={form.purchase_cost} onChange={e => setForm(p => ({ ...p, purchase_cost: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Daily Depreciation (ETB)</label><input type="number" className="form-control" value={form.daily_depreciation} onChange={e => setForm(p => ({ ...p, daily_depreciation: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>{['Active','Under Maintenance','Idle','Disposed'].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="flex gap-2 mt-2"><button className="btn btn-primary" onClick={addEquipment}>Register Asset</button><button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button></div>
          </div>
        </div>
      )}

      {/* Add Cost Modal */}
      {showCostModal && selectedEq && (
        <div className="modal-overlay" onClick={() => setShowCostModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Record Cost — {selectedEq.name}</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Cost Type</label><select className="form-control" value={costForm.cost_type} onChange={e => setCostForm(p => ({ ...p, cost_type: e.target.value }))}>{['Maintenance','Repair','Operator','Other'].map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-control" value={costForm.cost_date} onChange={e => setCostForm(p => ({ ...p, cost_date: e.target.value }))} /></div>
            </div>
            <div className="form-group mb-4"><label className="form-label">Amount (ETB)</label><input type="number" className="form-control" placeholder="0" value={costForm.amount} onChange={e => setCostForm(p => ({ ...p, amount: e.target.value }))} /></div>
            <div className="form-group mb-4"><label className="form-label">Notes</label><input className="form-control" placeholder="Description of work done" value={costForm.notes} onChange={e => setCostForm(p => ({ ...p, notes: e.target.value }))} /></div>
            <div className="flex gap-2"><button className="btn btn-primary" onClick={addCost}>Save Cost</button><button className="btn btn-secondary" onClick={() => setShowCostModal(false)}>Cancel</button></div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
