'use client';

import { useState, useEffect, useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import ClientDrawer, { clientInitials, clientColor } from './ClientDrawer';
import ContactDrawer from './ContactDrawer';

const TYPE_COLORS = {
  'Importer':          'chip-blue',
  'Exporter':          'chip-amber',
  'Freight Forwarder': 'chip',
  'NVOCC':             'chip',
};

const STATUS_BADGE = {
  active:   { label: 'Active',   cls: 'chip-green' },
  inactive: { label: 'Inactive', cls: 'chip-red'   },
};

export default function ClientsPage() {
  const [clients,        setClients]        = useState([]);
  const [contacts,       setContacts]       = useState([]);
  const [leadCounts,     setLeadCounts]     = useState({});
  const [selectedClient, setSelectedClient] = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [saving,         setSaving]         = useState(false);
  const [error,          setError]          = useState(null);
  const [query,          setQuery]          = useState('');

  // Client drawer
  const [clientMode,   setClientMode]   = useState(null);
  const [clientTarget, setClientTarget] = useState(null);

  // Contact drawer
  const [contactMode,   setContactMode]   = useState(null);
  const [contactTarget, setContactTarget] = useState(null);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true); setError(null);
    try {
      const [cRes, ctRes, lRes] = await Promise.all([
        fetch('/api/clients'),
        fetch('/api/client-contacts'),
        fetch('/api/leads'),
      ]);
      const [cData, ctData, lData] = await Promise.all([cRes.json(), ctRes.json(), lRes.json()]);
      if (!cRes.ok)  throw new Error(cData.error  || 'Failed to load clients.');
      if (!ctRes.ok) throw new Error(ctData.error || 'Failed to load contacts.');
      setClients(cData.clients    || []);
      setContacts(ctData.contacts || []);
      const counts = {};
      (lData.leads || []).forEach((l) => { counts[l.clientId] = (counts[l.clientId] || 0) + 1; });
      setLeadCounts(counts);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  const filteredClients = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      (c.country || '').toLowerCase().includes(q) ||
      (c.type    || '').toLowerCase().includes(q)
    );
  }, [clients, query]);

  const contactCounts = useMemo(() => {
    const m = {};
    contacts.forEach((ct) => { m[ct.clientId] = (m[ct.clientId] || 0) + 1; });
    return m;
  }, [contacts]);

  const clientContacts = useMemo(
    () => selectedClient ? contacts.filter((ct) => ct.clientId === selectedClient.id) : [],
    [contacts, selectedClient]
  );

  // ── Client CRUD ──
  async function handleSaveClient(formData) {
    setSaving(true); setError(null);
    try {
      if (clientMode === 'add') {
        const res  = await fetch('/api/clients', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create client.');
        setClients((prev) => [...prev, data.client]);
        setSelectedClient(data.client);
      } else {
        const res  = await fetch(`/api/clients/${clientTarget.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update client.');
        setClients((prev) => prev.map((c) => (c.id === clientTarget.id ? data.client : c)));
        if (selectedClient?.id === clientTarget.id) setSelectedClient(data.client);
      }
      setClientMode(null); setClientTarget(null);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handleDeleteClient(id) {
    try {
      const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) throw new Error('Failed to delete client.');
      setClients((prev) => prev.filter((c) => c.id !== id));
      setContacts((prev) => prev.filter((ct) => ct.clientId !== id));
      if (selectedClient?.id === id) setSelectedClient(null);
    } catch (err) { setError(err.message); }
  }

  // ── Contact CRUD ──
  async function handleSaveContact(formData) {
    setSaving(true); setError(null);
    try {
      if (contactMode === 'add') {
        const res  = await fetch('/api/client-contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create contact.');
        setContacts((prev) => [...prev, data.contact]);
      } else {
        const res  = await fetch(`/api/client-contacts/${contactTarget.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update contact.');
        setContacts((prev) => prev.map((ct) => (ct.id === contactTarget.id ? data.contact : ct)));
      }
      setContactMode(null); setContactTarget(null);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handleDeleteContact(id) {
    try {
      const res = await fetch(`/api/client-contacts/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) throw new Error('Failed to delete contact.');
      setContacts((prev) => prev.filter((ct) => ct.id !== id));
    } catch (err) { setError(err.message); }
  }

  const activeCount  = clients.filter((c) => c.status === 'active').length;
  const countryCount = new Set(clients.map((c) => c.country).filter(Boolean)).size;

  return (
    <div>
      {/* Header */}
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="tag">CRM · CLIENTS</div>
            <span className="chip chip-blue" style={{ fontSize: 9, padding: '2px 8px' }}>
              <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />
              {activeCount} active
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Clients & Contacts</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Manage client organisations and their contacts in one place.
          </p>
        </div>
        <button
          onClick={() => { setClientTarget(null); setClientMode('add'); }}
          className="btn btn-primary whitespace-nowrap shrink-0">
          <Icon name="plus" size={13} /> Add client
        </button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {[
          { label: 'Total Clients',  value: clients.length,  icon: 'building',     color: 'var(--text)'  },
          { label: 'Active',         value: activeCount,     icon: 'check-circle', color: 'var(--green)' },
          { label: 'Total Contacts', value: contacts.length, icon: 'users',        color: 'var(--blue)'  },
          { label: 'Countries',      value: countryCount,    icon: 'globe',        color: 'var(--amber)' },
        ].map((k) => (
          <div key={k.label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0" style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)` }}>
              <Icon name={k.icon} size={16} style={{ color: k.color }} />
            </div>
            <div>
              <div className="text-[22px] font-extrabold font-mono leading-none">{k.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-2)' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]"
          style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)' }}>
          <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto btn btn-ghost" style={{ padding: 4 }}><Icon name="x" size={13} /></button>
        </div>
      )}

      {/* Master-detail */}
      <div className="flex gap-4 items-start">

        {/* ── LEFT: client list ── */}
        <div className="card overflow-hidden shrink-0" style={{ width: 300 }}>
          <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="relative">
              <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
              <input className="input w-full" placeholder="Search clients…" value={query}
                onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 32, fontSize: 12 }} />
            </div>
          </div>

          {loading && (
            <div className="h-0.5 overflow-hidden" style={{ background: 'var(--border)' }}>
              <div className="h-full" style={{ width: '40%', background: 'var(--blue)', animation: 'progressBar 1.4s ease-in-out infinite' }} />
            </div>
          )}

          <div style={{ maxHeight: 'calc(100vh - 360px)', overflowY: 'auto' }}>
            {filteredClients.length === 0 ? (
              <div className="px-4 py-10 text-center text-[12.5px]" style={{ color: 'var(--text-3)' }}>
                {query ? 'No clients match.' : 'No clients yet. Click "Add client" to get started.'}
              </div>
            ) : filteredClients.map((c) => {
              const isSelected = selectedClient?.id === c.id;
              const ctCount    = contactCounts[c.id] || 0;
              const ldCount    = leadCounts[c.id]    || 0;
              return (
                <button key={c.id} onClick={() => setSelectedClient(c)}
                  className="w-full text-left px-4 py-3 flex items-center gap-3 transition border-b"
                  style={{
                    borderColor: 'var(--border)',
                    background:  isSelected ? 'color-mix(in oklab, var(--blue) 8%, transparent)' : 'transparent',
                    borderLeft:  `3px solid ${isSelected ? 'var(--blue)' : 'transparent'}`,
                  }}>
                  <div className="w-9 h-9 rounded-lg grid place-items-center text-[11px] font-bold shrink-0"
                    style={{ background: clientColor(c.name), color: 'white' }}>
                    {clientInitials(c.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[12.5px] truncate">{c.name}</div>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <span className="text-[10.5px]" style={{ color: 'var(--text-3)' }}>{c.type}</span>
                      {ctCount > 0 && <span className="chip" style={{ fontSize: 9, padding: '1px 5px' }}>{ctCount}c</span>}
                      {ldCount > 0 && <span className="chip chip-blue" style={{ fontSize: 9, padding: '1px 5px' }}>{ldCount}l</span>}
                    </div>
                  </div>
                  {c.status === 'active'
                    ? <span className="pulse-dot shrink-0" style={{ width: 6, height: 6 }} />
                    : <span className="shrink-0 rounded-full" style={{ width: 6, height: 6, background: 'var(--text-3)' }} />}
                </button>
              );
            })}
          </div>

          <div className="px-4 py-2 border-t text-[11px]" style={{ borderColor: 'var(--border)', color: 'var(--text-3)' }}>
            {filteredClients.length} of {clients.length} client{clients.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* ── RIGHT: detail panel ── */}
        <div className="flex-1 min-w-0">
          {!selectedClient ? (
            <div className="card flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl grid place-items-center mb-4"
                style={{ background: 'color-mix(in oklab, var(--blue) 10%, transparent)' }}>
                <Icon name="building" size={28} style={{ color: 'var(--blue-bright)' }} />
              </div>
              <div className="text-[15px] font-bold mb-1.5">Select a client</div>
              <div className="text-[12.5px]" style={{ color: 'var(--text-2)', maxWidth: 260 }}>
                Click any client on the left to view their details and contacts.
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <ClientDetail
                client={selectedClient}
                leadCount={leadCounts[selectedClient.id]    || 0}
                contactCount={contactCounts[selectedClient.id] || 0}
                onEdit={() => { setClientTarget(selectedClient); setClientMode('edit'); }}
                onDelete={() => handleDeleteClient(selectedClient.id)}
              />

              {/* Contacts panel */}
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <Icon name="users" size={14} style={{ color: 'var(--blue-bright)' }} />
                    <span className="font-bold text-[13px]">Contacts</span>
                    <span className="chip" style={{ fontSize: 9, padding: '1px 6px' }}>{clientContacts.length}</span>
                  </div>
                  <button
                    onClick={() => { setContactTarget(null); setContactMode('add'); }}
                    className="btn btn-primary"
                    style={{ padding: '5px 12px', fontSize: 11 }}>
                    <Icon name="plus" size={12} /> Add contact
                  </button>
                </div>

                {clientContacts.length === 0 ? (
                  <div className="px-4 py-12 text-center text-[12.5px]" style={{ color: 'var(--text-3)' }}>
                    No contacts for this client yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="tbl" style={{ minWidth: 560 }}>
                      <thead>
                        <tr>
                          <th>Name · Title</th>
                          <th>Email</th>
                          <th>Mobile</th>
                          <th>WhatsApp</th>
                          <th>Status</th>
                          <th style={{ minWidth: 100 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {clientContacts.map((ct) => (
                          <ContactRow key={ct.id} contact={ct}
                            onEdit={() => { setContactTarget(ct); setContactMode('edit'); }}
                            onDelete={() => handleDeleteContact(ct.id)} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <ClientDrawer
        mode={clientMode}
        client={clientTarget}
        onClose={() => { setClientMode(null); setClientTarget(null); }}
        onSave={handleSaveClient}
        saving={saving}
      />
      <ContactDrawer
        mode={contactMode}
        contact={contactTarget}
        clients={clients}
        defaultClientId={selectedClient?.id}
        onClose={() => { setContactMode(null); setContactTarget(null); }}
        onSave={handleSaveContact}
        saving={saving}
      />
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ClientDetail({ client, leadCount, contactCount, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const statusBdg = STATUS_BADGE[client.status] || STATUS_BADGE.inactive;

  return (
    <div className="card p-5">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl grid place-items-center text-[14px] font-bold shrink-0"
          style={{ background: clientColor(client.name), color: 'white' }}>
          {clientInitials(client.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-[18px] font-extrabold">{client.name}</span>
            <span className={`chip ${TYPE_COLORS[client.type] || ''}`} style={{ fontSize: 10 }}>{client.type}</span>
            <span className={`chip ${statusBdg.cls}`} style={{ fontSize: 10 }}>
              {client.status === 'active' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
              {statusBdg.label}
            </span>
          </div>
          <div className="flex items-center gap-4 flex-wrap text-[12px]" style={{ color: 'var(--text-2)' }}>
            {client.country && (
              <span className="flex items-center gap-1">
                <Icon name="globe" size={11} />{client.country}
              </span>
            )}
            {client.website && (
              <a href={client.website.startsWith('http') ? client.website : `https://${client.website}`}
                target="_blank" rel="noreferrer"
                className="flex items-center gap-1" style={{ color: 'var(--blue)', textDecoration: 'none' }}>
                <Icon name="external-link" size={11} />{client.website}
              </a>
            )}
            <span className="flex items-center gap-1"><Icon name="users" size={11} />{contactCount} contact{contactCount !== 1 ? 's' : ''}</span>
            <span className="flex items-center gap-1"><Icon name="target" size={11} />{leadCount} lead{leadCount !== 1 ? 's' : ''}</span>
          </div>
          {client.notes && (
            <p className="text-[12px] mt-1.5" style={{ color: 'var(--text-3)' }}>{client.notes}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {confirmDelete ? (
            <>
              <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Delete?</span>
              <button onClick={onDelete} className="btn" style={{ padding: '5px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}>Confirm</button>
              <button onClick={() => setConfirmDelete(false)} className="btn btn-ghost" style={{ padding: '5px 8px', fontSize: 11 }}>Cancel</button>
            </>
          ) : (
            <>
              <button onClick={onEdit} className="btn" style={{ padding: '6px 12px', fontSize: 11 }}>
                <Icon name="pencil" size={12} /> Edit
              </button>
              <button onClick={() => setConfirmDelete(true)} className="btn btn-ghost" style={{ padding: '6px 8px', fontSize: 11, color: 'var(--red)' }}>
                <Icon name="trash-2" size={12} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactRow({ contact, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const statusBdg = STATUS_BADGE[contact.status] || STATUS_BADGE.inactive;

  return (
    <tr>
      <td>
        <div className="font-semibold text-[12.5px]">{contact.name}</div>
        {contact.title && <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>{contact.title}</div>}
      </td>
      <td>
        {contact.email
          ? <a href={`mailto:${contact.email}`} className="text-[12px] font-mono" style={{ color: 'var(--blue)', textDecoration: 'none' }}>{contact.email}</a>
          : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
      </td>
      <td>
        {contact.mobile
          ? <a href={`tel:${contact.mobile}`} className="font-mono text-[12px]" style={{ color: 'var(--text)', textDecoration: 'none' }}>{contact.mobile}</a>
          : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
      </td>
      <td>
        {contact.whatsapp
          ? <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"
              className="font-mono text-[12px]" style={{ color: '#25D366', textDecoration: 'none' }}>
              {contact.whatsapp}
            </a>
          : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
      </td>
      <td>
        <span className={`chip ${statusBdg.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
          {contact.status === 'active' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
          {statusBdg.label}
        </span>
      </td>
      <td>
        {confirmDelete ? (
          <div className="flex items-center gap-1.5">
            <button onClick={onDelete} className="btn" style={{ padding: '4px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}>Confirm</button>
            <button onClick={() => setConfirmDelete(false)} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>Cancel</button>
          </div>
        ) : (
          <div className="flex items-center gap-1 justify-end">
            <button onClick={onEdit} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 11 }}>
              <Icon name="pencil" size={12} /> Edit
            </button>
            <button onClick={() => setConfirmDelete(true)} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 11, color: 'var(--red)' }}>
              <Icon name="trash-2" size={12} />
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
