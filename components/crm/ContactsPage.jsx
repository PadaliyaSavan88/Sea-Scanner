'use client';

import { useState, useEffect } from 'react';
import Icon          from '@/components/ui/Icon';
import ContactTable  from './ContactTable';
import ContactDrawer from './ContactDrawer';

export default function ContactsPage() {
  const [contacts,        setContacts]        = useState([]);
  const [clients,         setClients]         = useState([]);
  const [drawerMode,      setDrawerMode]      = useState(null);
  const [selectedContact, setSelectedContact] = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [saving,          setSaving]          = useState(false);
  const [error,           setError]           = useState(null);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true); setError(null);
    try {
      const [cRes, clRes] = await Promise.all([fetch('/api/client-contacts'), fetch('/api/clients')]);
      const [cData, clData] = await Promise.all([cRes.json(), clRes.json()]);
      if (!cRes.ok)  throw new Error(cData.error  || 'Failed to load contacts.');
      if (!clRes.ok) throw new Error(clData.error || 'Failed to load clients.');
      setContacts(cData.contacts   || []);
      setClients(clData.clients    || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  function openAdd()            { setSelectedContact(null); setDrawerMode('add'); }
  function openEdit(c)          { setSelectedContact(c);    setDrawerMode('edit'); }
  function closeDrawer()        { setDrawerMode(null); setSelectedContact(null); }

  async function handleSave(formData) {
    setSaving(true); setError(null);
    try {
      if (drawerMode === 'add') {
        const res  = await fetch('/api/client-contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create contact.');
        setContacts((prev) => [...prev, data.contact]);
      } else if (drawerMode === 'edit' && selectedContact) {
        const res  = await fetch(`/api/client-contacts/${selectedContact.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update contact.');
        setContacts((prev) => prev.map((c) => (c.id === selectedContact.id ? data.contact : c)));
      }
      closeDrawer();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/client-contacts/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete contact.');
      }
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) { setError(err.message); }
  }

  const activeCount  = contacts.filter((c) => c.status === 'active').length;
  const clientsCovered = new Set(contacts.map((c) => c.clientId)).size;

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="tag">CRM · CLIENT CONTACTS</div>
            <span className="chip chip-blue" style={{ fontSize: 9, padding: '2px 8px' }}>
              <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />
              {activeCount} active
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Client Contacts</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Manage contacts at your client organisations — logistics managers, procurement heads, and decision-makers.
          </p>
        </div>
        <button onClick={openAdd} className="btn btn-primary whitespace-nowrap shrink-0">
          <Icon name="plus" size={13} /> Add contact
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Total Contacts',   value: contacts.length, icon: 'users',       color: 'var(--text)' },
          { label: 'Active Contacts',  value: activeCount,     icon: 'user-check',  color: 'var(--green)' },
          { label: 'Clients Covered',  value: clientsCovered,  icon: 'building',    color: 'var(--blue)' },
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
        <div className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]" style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)' }}>
          <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto btn btn-ghost" style={{ padding: 4 }}><Icon name="x" size={13} /></button>
        </div>
      )}

      <ContactTable contacts={contacts} clients={clients} onEdit={openEdit} onDelete={handleDelete} loading={loading} />
      <ContactDrawer mode={drawerMode} contact={selectedContact} clients={clients} onClose={closeDrawer} onSave={handleSave} saving={saving} />
    </div>
  );
}
