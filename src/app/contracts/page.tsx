'use client'

import React, { useState, useEffect } from 'react'
import AppShell from '@/components/AppShell'
import { createClient } from '@/utils/supabase/client'

interface Project { id: string; name: string }
interface Contract {
  id: string; project_id: string; contract_number: string; contractor_name: string
  contract_value: number; start_date: string; end_date: string; status: string; description: string
}
interface Milestone { id: string; contract_id: string; name: string; due_date: string; completion_pct: number; status: string }
interface VariationOrder { id: string; contract_id: string; vo_number: string; description: string; amount: number; status: string; issued_date: string }
interface PaymentCert { id: string; contract_id: string; certificate_number: string; period_from: string; period_to: string; gross_amount: number; retention_pct: number; net_amount: number; status: string }

type TabType = 'contracts' | 'milestones' | 'variations' | 'payments'

const STATUS_BADGE: Record<string, string> = {
  Active: 'badge-green', Completed: 'badge-blue', Terminated: 'badge-red', 'On Hold': 'badge-amber',
  Pending: 'badge-amber', Approved: 'badge-green', Rejected: 'badge-red',
  'In Progress': 'badge-blue', Overdue: 'badge-red',
  Draft: 'badge-gray', Submitted: 'badge-amber', Certified: 'badge-blue', Paid: 'badge-green',
}

export default function ContractsPage() {
  const supabase = createClient()
  const [projects, setProjects] = useState<Project[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [variations, setVariations] = useState<VariationOrder[]>([])
  const [payments, setPayments] = useState<PaymentCert[]>([])
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null)
  const [tab, setTab] = useState<TabType>('contracts')
  const [showContractModal, setShowContractModal] = useState(false)
  const [showMilestoneModal, setShowMilestoneModal] = useState(false)
  const [showVOModal, setShowVOModal] = useState(false)
  const [showPayModal, setShowPayModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState('')
  const [contractForm, setContractForm] = useState({ contract_number: '', contractor_name: '', contract_value: '', start_date: '', end_date: '', status: 'Active', description: '' })
  const [milestoneForm, setMilestoneForm] = useState({ name: '', due_date: '', completion_pct: '0', status: 'Pending' })
  const [voForm, setVOForm] = useState({ vo_number: '', description: '', amount: '', status: 'Pending', issued_date: new Date().toISOString().slice(0, 10) })
  const [payForm, setPayForm] = useState({ certificate_number: '', period_from: '', period_to: '', gross_amount: '', retention_pct: '10', status: 'Draft' })

  useEffect(() => {
    supabase.from('projects').select('id,name').eq('status', 'Active').then(({ data }) => {
      if (data && data.length > 0) { setProjects(data); setSelectedProject(data[0].id) }
    })
  }, [])

  useEffect(() => { if (selectedProject) loadContracts() }, [selectedProject])

  async function loadContracts() {
    const { data } = await supabase.from('contracts').select('*').eq('project_id', selectedProject).order('created_at', { ascending: false })
    setContracts(data || [])
    if (data && data.length > 0 && !selectedContract) setSelectedContract(data[0])
  }

  useEffect(() => {
    if (selectedContract) {
      supabase.from('milestones').select('*').eq('contract_id', selectedContract.id).order('due_date').then(({ data }) => setMilestones(data || []))
      supabase.from('variation_orders').select('*').eq('contract_id', selectedContract.id).order('issued_date', { ascending: false }).then(({ data }) => setVariations(data || []))
      supabase.from('payment_certificates').select('*').eq('contract_id', selectedContract.id).order('created_at', { ascending: false }).then(({ data }) => setPayments(data || []))
    }
  }, [selectedContract])

  async function addContract() {
    const { error } = await supabase.from('contracts').insert({ project_id: selectedProject, ...contractForm, contract_value: parseFloat(contractForm.contract_value) || 0 })
    if (!error) { setShowContractModal(false); loadContracts() }
  }

  async function addMilestone() {
    if (!selectedContract) return
    const { error } = await supabase.from('milestones').insert({ contract_id: selectedContract.id, ...milestoneForm, completion_pct: parseFloat(milestoneForm.completion_pct) || 0 })
    if (!error) { setShowMilestoneModal(false); supabase.from('milestones').select('*').eq('contract_id', selectedContract.id).order('due_date').then(({ data }) => setMilestones(data || [])) }
  }

  async function addVO() {
    if (!selectedContract) return
    const { error } = await supabase.from('variation_orders').insert({ contract_id: selectedContract.id, ...voForm, amount: parseFloat(voForm.amount) || 0 })
    if (!error) { setShowVOModal(false); supabase.from('variation_orders').select('*').eq('contract_id', selectedContract.id).then(({ data }) => setVariations(data || [])) }
  }

  async function addPayment() {
    if (!selectedContract) return
    const { error } = await supabase.from('payment_certificates').insert({ contract_id: selectedContract.id, ...payForm, gross_amount: parseFloat(payForm.gross_amount) || 0, retention_pct: parseFloat(payForm.retention_pct) || 10 })
    if (!error) { setShowPayModal(false); supabase.from('payment_certificates').select('*').eq('contract_id', selectedContract.id).then(({ data }) => setPayments(data || [])) }
  }

  const totalVOs = variations.filter(v => v.status === 'Approved').reduce((s, v) => s + v.amount, 0)
  const totalPaid = payments.filter(p => p.status === 'Paid').reduce((s, p) => s + p.net_amount, 0)

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <div className="page-title">📝 Contract Management</div>
          <div className="page-subtitle">Milestones, variation orders, and payment reconciliation</div>
        </div>
        <div className="flex gap-2">
          <select className="form-control" value={selectedProject} onChange={e => setSelectedProject(e.target.value)} style={{ width: '220px' }}>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setShowContractModal(true)}>+ New Contract</button>
        </div>
      </div>

      <div className="page-body animate-fade" style={{ display: 'flex', gap: '24px' }}>
        {/* Contract List */}
        <div style={{ width: '280px', flexShrink: 0 }}>
          <div className="card-title mb-4">Contracts</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {contracts.length === 0 ? (
              <div className="empty-state"><p>No contracts yet</p></div>
            ) : contracts.map(c => (
              <div
                key={c.id}
                onClick={() => setSelectedContract(c)}
                style={{
                  background: selectedContract?.id === c.id ? 'var(--amber-glow)' : 'var(--surface-2)',
                  border: `1px solid ${selectedContract?.id === c.id ? 'rgba(251,191,36,0.25)' : 'var(--border-dim)'}`,
                  borderRadius: '10px', padding: '14px', cursor: 'pointer', transition: 'all 0.15s'
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--amber-400)', fontWeight: 700, marginBottom: '4px' }}>{c.contract_number}</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', marginBottom: '6px' }}>{c.contractor_name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--slate-400)' }}>ETB {(c.contract_value / 1e6).toFixed(1)}M</span>
                  <span className={`badge ${STATUS_BADGE[c.status] || 'badge-gray'}`}>{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        <div style={{ flex: 1 }}>
          {!selectedContract ? (
            <div className="card"><div className="empty-state"><p>Select a contract to view details</p></div></div>
          ) : (
            <>
              {/* Contract Overview */}
              <div className="card mb-4">
                <div className="card-header">
                  <div>
                    <div className="card-title">{selectedContract.contractor_name}</div>
                    <div className="card-sub">{selectedContract.contract_number} · {selectedContract.description}</div>
                  </div>
                  <span className={`badge ${STATUS_BADGE[selectedContract.status] || 'badge-gray'}`}>{selectedContract.status}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                  {[
                    { label: 'Contract Value', value: `ETB ${(selectedContract.contract_value).toLocaleString()}` },
                    { label: 'Approved VOs', value: `ETB ${totalVOs.toLocaleString()}`, color: 'var(--amber-400)' },
                    { label: 'Total Paid', value: `ETB ${totalPaid.toLocaleString()}`, color: 'var(--green-400)' },
                    { label: 'Milestones', value: `${milestones.filter(m => m.status === 'Completed').length}/${milestones.length}` },
                  ].map((item, i) => (
                    <div key={i} style={{ background: 'var(--slate-800)', borderRadius: '8px', padding: '12px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--slate-400)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>{item.label}</div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: item.color || '#fff' }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', borderBottom: '1px solid var(--border-dim)', paddingBottom: '0' }}>
                {([['milestones', '🎯 Milestones'], ['variations', '🔄 Variation Orders'], ['payments', '💰 Payment Certs']] as [TabType, string][]).map(([key, label]) => (
                  <button key={key} onClick={() => setTab(key)} style={{
                    background: tab === key ? 'var(--amber-glow)' : 'none',
                    border: 'none', borderBottom: tab === key ? '2px solid var(--amber-500)' : '2px solid transparent',
                    color: tab === key ? 'var(--amber-400)' : 'var(--slate-400)',
                    padding: '10px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s'
                  }}>{label}</button>
                ))}
                <div style={{ marginLeft: 'auto', paddingBottom: '8px' }}>
                  {tab === 'milestones' && <button className="btn btn-primary btn-sm" onClick={() => setShowMilestoneModal(true)}>+ Add Milestone</button>}
                  {tab === 'variations' && <button className="btn btn-primary btn-sm" onClick={() => setShowVOModal(true)}>+ Add VO</button>}
                  {tab === 'payments' && <button className="btn btn-primary btn-sm" onClick={() => setShowPayModal(true)}>+ Add Certificate</button>}
                </div>
              </div>

              {/* Milestones Tab */}
              {tab === 'milestones' && (
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Milestone</th><th>Due Date</th><th>Completion</th><th>Status</th></tr></thead>
                    <tbody>
                      {milestones.length === 0 ? (
                        <tr><td colSpan={4}><div className="empty-state"><p>No milestones added yet</p></div></td></tr>
                      ) : milestones.map(m => (
                        <tr key={m.id}>
                          <td style={{ fontWeight: 600 }}>{m.name}</td>
                          <td>{m.due_date || '—'}</td>
                          <td style={{ width: '200px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div className="progress-bar" style={{ flex: 1 }}>
                                <div className={`progress-fill${m.completion_pct >= 100 ? '-green' : ''}`} style={{ width: `${m.completion_pct}%` }} />
                              </div>
                              <span style={{ fontSize: '12px', color: 'var(--slate-300)', width: '36px', textAlign: 'right' }}>{m.completion_pct}%</span>
                            </div>
                          </td>
                          <td><span className={`badge ${STATUS_BADGE[m.status] || 'badge-gray'}`}>{m.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Variation Orders Tab */}
              {tab === 'variations' && (
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>VO Number</th><th>Description</th><th>Amount (ETB)</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                      {variations.length === 0 ? (
                        <tr><td colSpan={5}><div className="empty-state"><p>No variation orders yet</p></div></td></tr>
                      ) : variations.map(v => (
                        <tr key={v.id}>
                          <td><span className="font-mono text-amber" style={{ fontSize: '12px' }}>{v.vo_number}</span></td>
                          <td>{v.description}</td>
                          <td className="text-right font-mono">{v.amount.toLocaleString()}</td>
                          <td>{v.issued_date}</td>
                          <td><span className={`badge ${STATUS_BADGE[v.status] || 'badge-gray'}`}>{v.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Payments Tab */}
              {tab === 'payments' && (
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Certificate #</th><th>Period</th><th>Gross (ETB)</th><th>Retention %</th><th>Net (ETB)</th><th>Status</th></tr></thead>
                    <tbody>
                      {payments.length === 0 ? (
                        <tr><td colSpan={6}><div className="empty-state"><p>No payment certificates yet</p></div></td></tr>
                      ) : payments.map(p => (
                        <tr key={p.id}>
                          <td><span className="font-mono text-amber" style={{ fontSize: '12px' }}>{p.certificate_number}</span></td>
                          <td style={{ fontSize: '12px' }}>{p.period_from} → {p.period_to}</td>
                          <td className="text-right font-mono">{p.gross_amount.toLocaleString()}</td>
                          <td className="text-right">{p.retention_pct}%</td>
                          <td className="text-right font-mono text-green">{(p.net_amount || 0).toLocaleString()}</td>
                          <td><span className={`badge ${STATUS_BADGE[p.status] || 'badge-gray'}`}>{p.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Contract Modal */}
      {showContractModal && (
        <div className="modal-overlay" onClick={() => setShowContractModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">New Contract</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Contract Number *</label><input className="form-control" placeholder="CTR-2024-001" value={contractForm.contract_number} onChange={e => setContractForm(p => ({ ...p, contract_number: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={contractForm.status} onChange={e => setContractForm(p => ({ ...p, status: e.target.value }))}>{['Active','Completed','Terminated','On Hold'].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-group mb-4"><label className="form-label">Contractor Name *</label><input className="form-control" placeholder="Contractor company name" value={contractForm.contractor_name} onChange={e => setContractForm(p => ({ ...p, contractor_name: e.target.value }))} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Contract Value (ETB)</label><input type="number" className="form-control" placeholder="0" value={contractForm.contract_value} onChange={e => setContractForm(p => ({ ...p, contract_value: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Start Date</label><input type="date" className="form-control" value={contractForm.start_date} onChange={e => setContractForm(p => ({ ...p, start_date: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">End Date</label><input type="date" className="form-control" value={contractForm.end_date} onChange={e => setContractForm(p => ({ ...p, end_date: e.target.value }))} /></div>
            </div>
            <div className="form-group mb-4"><label className="form-label">Description</label><input className="form-control" placeholder="Scope of work..." value={contractForm.description} onChange={e => setContractForm(p => ({ ...p, description: e.target.value }))} /></div>
            <div className="flex gap-2"><button className="btn btn-primary" onClick={addContract}>Save Contract</button><button className="btn btn-secondary" onClick={() => setShowContractModal(false)}>Cancel</button></div>
          </div>
        </div>
      )}

      {/* Milestone Modal */}
      {showMilestoneModal && (
        <div className="modal-overlay" onClick={() => setShowMilestoneModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add Milestone</div>
            <div className="form-group mb-4"><label className="form-label">Milestone Name *</label><input className="form-control" placeholder="e.g. Earthworks Completion" value={milestoneForm.name} onChange={e => setMilestoneForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Due Date</label><input type="date" className="form-control" value={milestoneForm.due_date} onChange={e => setMilestoneForm(p => ({ ...p, due_date: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Completion %</label><input type="number" min="0" max="100" className="form-control" value={milestoneForm.completion_pct} onChange={e => setMilestoneForm(p => ({ ...p, completion_pct: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={milestoneForm.status} onChange={e => setMilestoneForm(p => ({ ...p, status: e.target.value }))}>{['Pending','In Progress','Completed','Overdue'].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="flex gap-2"><button className="btn btn-primary" onClick={addMilestone}>Save</button><button className="btn btn-secondary" onClick={() => setShowMilestoneModal(false)}>Cancel</button></div>
          </div>
        </div>
      )}

      {/* VO Modal */}
      {showVOModal && (
        <div className="modal-overlay" onClick={() => setShowVOModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add Variation Order</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">VO Number *</label><input className="form-control" placeholder="VO-001" value={voForm.vo_number} onChange={e => setVOForm(p => ({ ...p, vo_number: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={voForm.status} onChange={e => setVOForm(p => ({ ...p, status: e.target.value }))}>{['Pending','Approved','Rejected'].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-group mb-4"><label className="form-label">Description</label><input className="form-control" placeholder="Description of variation" value={voForm.description} onChange={e => setVOForm(p => ({ ...p, description: e.target.value }))} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Amount (ETB)</label><input type="number" className="form-control" value={voForm.amount} onChange={e => setVOForm(p => ({ ...p, amount: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Issued Date</label><input type="date" className="form-control" value={voForm.issued_date} onChange={e => setVOForm(p => ({ ...p, issued_date: e.target.value }))} /></div>
            </div>
            <div className="flex gap-2"><button className="btn btn-primary" onClick={addVO}>Save VO</button><button className="btn btn-secondary" onClick={() => setShowVOModal(false)}>Cancel</button></div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayModal && (
        <div className="modal-overlay" onClick={() => setShowPayModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add Payment Certificate</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Certificate # *</label><input className="form-control" placeholder="IPC-001" value={payForm.certificate_number} onChange={e => setPayForm(p => ({ ...p, certificate_number: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-control" value={payForm.status} onChange={e => setPayForm(p => ({ ...p, status: e.target.value }))}>{['Draft','Submitted','Certified','Paid'].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Period From</label><input type="date" className="form-control" value={payForm.period_from} onChange={e => setPayForm(p => ({ ...p, period_from: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Period To</label><input type="date" className="form-control" value={payForm.period_to} onChange={e => setPayForm(p => ({ ...p, period_to: e.target.value }))} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Gross Amount (ETB)</label><input type="number" className="form-control" value={payForm.gross_amount} onChange={e => setPayForm(p => ({ ...p, gross_amount: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Retention %</label><input type="number" className="form-control" value={payForm.retention_pct} onChange={e => setPayForm(p => ({ ...p, retention_pct: e.target.value }))} /></div>
            </div>
            <div className="flex gap-2 mt-2"><button className="btn btn-primary" onClick={addPayment}>Save Certificate</button><button className="btn btn-secondary" onClick={() => setShowPayModal(false)}>Cancel</button></div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
