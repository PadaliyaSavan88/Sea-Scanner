'use client';

import { useState, useEffect, useCallback } from 'react';
import Icon from '@/components/ui/Icon';
import OrgDetailDrawer from './OrgDetailDrawer';

const STATUS_CHIP = { trial: 'chip-amber', active: 'chip-green', suspended: 'chip-red' };
const PLAN_CHIP   = { trial: 'chip-amber', starter: 'chip-blue', pro: 'chip', enterprise: 'chip-green' };

const BLANK_CREATE = { name: '', domain: '', billingEmail: '', adminEmail: '', adminFirstName: '', adminLastName: '' };

export default function OrgsScreen() {
  const [orgs,       setOrgs]       = useState([]);
  const [planDefaults, setPlanDefaults] = useState({});
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeId,   setActiveId]   = useState(null);
  const [creating,   setCreating]   = useState(false);
  const [createForm, setCreateForm] = useState(BLANK_CREATE);
  const [createSaving, setCreateSaving] = useState(false);
  const [createError,  setCreateError]  = useState('');
  const [newOrgResult, setNewOrgResult] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page, limit: 20, ...(search && { search }), ...(statusFilter && { status: statusFilter }) });
      const [orgsRes, plansRes] = await Promise.all([
        fetch(`/api/admin/organisations?${qs}`).then((r) => r.json()),
        fetch('/api/admin/plans').then((r) => r.json()),
      ]);
      setOrgs(orgsRes.rows || []);
      setTotalPages(orgsRes.pages || 1);
      setPlanDefaults(plansRes || {});
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreateSaving(true); setCreateError('');
    try {
      const res  = await fetch('/api/admin/organisations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create');
      setNewOrgResult(data);
      load();
    } catch (err) { setCreateError(err.message); }
    finally { setCreateSaving(false); }
  }

  function closeCreate() { setCreating(false); setCreateForm(BLANK_CREATE); setCreateError(''); setNewOrgResult(null); }

  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="tag mb-1">ADMIN CONSOLE</div>
          <h1 className="text-[24px] font-extrabold tracking-tight">Organisations</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>Manage all customer organisations, plans, and access.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn btn-primary" style={{ fontSize: 12 }}>
          <Icon name="plus" size={13} /> New Organisation
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input className="input w-full" placeholder="Search by name…" style={{ paddingLeft: 30 }}
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input" style={{ width: 140 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="trial">Trial</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="tbl w-full">
          <thead>
            <tr>
              <th>Organisation</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Users</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8" style={{ color: 'var(--text-3)' }}>Loading…</td></tr>
            ) : orgs.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8" style={{ color: 'var(--text-3)' }}>No organisations found.</td></tr>
            ) : orgs.map((org) => (
              <tr key={org.id} className="cursor-pointer hover:bg-[var(--card-2)]" onClick={() => setActiveId(org.id)}>
                <td>
                  <div className="font-semibold text-[13px]">{org.name}</div>
                  {org.domain && <div className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>{org.domain}</div>}
                </td>
                <td><span className={`chip ${PLAN_CHIP[org.plan] || 'chip'}`} style={{ fontSize: 10, padding: '2px 8px' }}>{org.plan}</span></td>
                <td><span className={`chip ${STATUS_CHIP[org.status] || 'chip'}`} style={{ fontSize: 10, padding: '2px 8px' }}>{org.status}</span></td>
                <td className="font-mono text-[12px]">{org.users?.length || 0}</td>
                <td className="text-[11.5px]" style={{ color: 'var(--text-3)' }}>
                  {org.createdAt ? new Date(org.createdAt).toLocaleDateString('en-GB') : '—'}
                </td>
                <td><Icon name="chevron-right" size={13} style={{ color: 'var(--text-3)' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            <Icon name="chevron-left" size={13} />
          </button>
          <span className="text-[12px]" style={{ color: 'var(--text-2)' }}>Page {page} of {totalPages}</span>
          <button className="btn btn-ghost" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            <Icon name="chevron-right" size={13} />
          </button>
        </div>
      )}

      {/* Create modal */}
      {creating && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={closeCreate} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[16px]">New Organisation</h2>
                <button onClick={closeCreate} className="btn btn-ghost" style={{ padding: 6 }}><Icon name="x" size={15} /></button>
              </div>

              {newOrgResult ? (
                <div>
                  <div className="rounded-xl p-4 mb-4" style={{ background: 'color-mix(in oklab, var(--green) 8%, transparent)', border: '1px solid color-mix(in oklab, var(--green) 25%, transparent)' }}>
                    <div className="font-semibold mb-2" style={{ color: 'var(--green)' }}>Organisation created!</div>
                    <div className="text-[12.5px] mb-1">Send these credentials to the admin:</div>
                    <div className="font-mono text-[12px] mb-1"><span style={{ color: 'var(--text-3)' }}>Email: </span>{newOrgResult.org?.users?.[0]?.email || createForm.adminEmail}</div>
                    <div className="font-mono text-[14px] font-bold p-2 rounded-lg mt-2" style={{ background: 'var(--card-2)', letterSpacing: 2 }}>
                      {newOrgResult.tempPassword}
                    </div>
                  </div>
                  <button onClick={closeCreate} className="btn btn-primary w-full">Done</button>
                </div>
              ) : (
                <form onSubmit={handleCreate} className="flex flex-col gap-3">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-3)' }}>Organisation</div>
                  {[
                    { label: 'Name *',         key: 'name',         placeholder: 'Acme Logistics' },
                    { label: 'Domain',         key: 'domain',       placeholder: 'acme.com' },
                    { label: 'Billing Email',  key: 'billingEmail', placeholder: 'billing@acme.com' },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>{label}</label>
                      <input className="input w-full" placeholder={placeholder}
                        value={createForm[key]} onChange={(e) => setCreateForm((f) => ({ ...f, [key]: e.target.value }))} />
                    </div>
                  ))}

                  <div className="text-[10.5px] font-bold uppercase tracking-wider mt-2 mb-1" style={{ color: 'var(--text-3)' }}>Admin User</div>
                  {[
                    { label: 'Admin Email *',      key: 'adminEmail',     placeholder: 'admin@acme.com' },
                    { label: 'First Name',         key: 'adminFirstName', placeholder: 'Jane' },
                    { label: 'Last Name',          key: 'adminLastName',  placeholder: 'Doe' },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>{label}</label>
                      <input className="input w-full" placeholder={placeholder}
                        value={createForm[key]} onChange={(e) => setCreateForm((f) => ({ ...f, [key]: e.target.value }))} />
                    </div>
                  ))}

                  {createError && <div className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)' }}>{createError}</div>}

                  <div className="flex gap-2 mt-2">
                    <button type="button" onClick={closeCreate} className="btn btn-ghost flex-1">Cancel</button>
                    <button type="submit" disabled={createSaving} className="btn btn-primary flex-1">
                      {createSaving ? 'Creating…' : 'Create Organisation'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </>
      )}

      <OrgDetailDrawer
        orgId={activeId}
        planDefaults={planDefaults}
        onClose={() => setActiveId(null)}
        onUpdated={load}
      />
    </div>
  );
}
