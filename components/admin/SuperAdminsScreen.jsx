'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/Icon';

const BLANK = { email: '', firstName: '', lastName: '' };

export default function SuperAdminsScreen({ me }) {
  const [admins,  setAdmins]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form,    setForm]    = useState(BLANK);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');
  const [newAdmin, setNewAdmin] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await fetch('/api/admin/super-admins').then((r) => r.json());
      setAdmins(Array.isArray(data) ? data : []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res  = await fetch('/api/admin/super-admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setNewAdmin(data);
      load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handleDeactivate(id) {
    if (!confirm('Deactivate this super admin? They will lose all access.')) return;
    try {
      await fetch(`/api/admin/super-admins/${id}`, { method: 'DELETE' });
      load();
    } catch { /* silent */ }
  }

  function closeCreate() { setCreating(false); setForm(BLANK); setError(''); setNewAdmin(null); }

  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="tag mb-1">ADMIN CONSOLE</div>
          <h1 className="text-[24px] font-extrabold tracking-tight">Super Admins</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>Manage platform super admin accounts.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn btn-primary" style={{ fontSize: 12 }}>
          <Icon name="plus" size={13} /> Add Super Admin
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="tbl w-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-8" style={{ color: 'var(--text-3)' }}>Loading…</td></tr>
            ) : admins.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8" style={{ color: 'var(--text-3)' }}>No super admins found.</td></tr>
            ) : admins.map((a) => (
              <tr key={a.id}>
                <td>
                  <div className="font-semibold text-[13px]">{a.firstName} {a.lastName}</div>
                </td>
                <td className="text-[12.5px]">{a.email}</td>
                <td>
                  <span className={`chip ${a.status === 'active' ? 'chip-green' : 'chip-red'}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                    {a.status}
                  </span>
                </td>
                <td className="text-[11.5px]" style={{ color: 'var(--text-3)' }}>
                  {a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-GB') : '—'}
                </td>
                <td>
                  {a.email !== me?.email && a.status === 'active' && (
                    <button onClick={() => handleDeactivate(a.id)} className="btn btn-ghost" style={{ fontSize: 11, padding: '4px 8px', color: 'var(--red)' }}>
                      <Icon name="user-x" size={12} /> Deactivate
                    </button>
                  )}
                  {a.email === me?.email && (
                    <span className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>You</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      {creating && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={closeCreate} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="card w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[16px]">Add Super Admin</h2>
                <button onClick={closeCreate} className="btn btn-ghost" style={{ padding: 6 }}><Icon name="x" size={15} /></button>
              </div>

              {newAdmin ? (
                <div>
                  <div className="rounded-xl p-4 mb-4" style={{ background: 'color-mix(in oklab, var(--green) 8%, transparent)', border: '1px solid color-mix(in oklab, var(--green) 25%, transparent)' }}>
                    <div className="font-semibold mb-2" style={{ color: 'var(--green)' }}>Super admin created!</div>
                    <div className="text-[12px] mb-1">Share these credentials securely:</div>
                    <div className="font-mono text-[12px] mb-1"><span style={{ color: 'var(--text-3)' }}>Email: </span>{newAdmin.admin?.email}</div>
                    <div className="font-mono text-[14px] font-bold p-2 rounded-lg mt-2" style={{ background: 'var(--card-2)', letterSpacing: 2 }}>
                      {newAdmin.tempPassword}
                    </div>
                  </div>
                  <button onClick={closeCreate} className="btn btn-primary w-full">Done</button>
                </div>
              ) : (
                <form onSubmit={handleCreate} className="flex flex-col gap-3">
                  {[
                    { label: 'Email *',      key: 'email',     placeholder: 'admin@susea.ai' },
                    { label: 'First Name',   key: 'firstName', placeholder: 'Jane' },
                    { label: 'Last Name',    key: 'lastName',  placeholder: 'Doe' },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="text-[11.5px] font-semibold mb-1 block" style={{ color: 'var(--text-2)' }}>{label}</label>
                      <input className="input w-full" placeholder={placeholder}
                        value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
                    </div>
                  ))}

                  {error && <div className="rounded-lg px-3 py-2 text-[12px]" style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)' }}>{error}</div>}

                  <div className="flex gap-2 mt-1">
                    <button type="button" onClick={closeCreate} className="btn btn-ghost flex-1">Cancel</button>
                    <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                      {saving ? 'Creating…' : 'Create'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
