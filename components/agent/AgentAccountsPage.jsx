'use client';

import { useState, useEffect, useMemo } from 'react';
import Icon from '@/components/ui/Icon';

const STATUS_CHIP = {
  invited:  { label: 'Invited',  cls: 'chip-amber' },
  active:   { label: 'Active',   cls: 'chip-green' },
  inactive: { label: 'Inactive', cls: 'chip'       },
};

export default function AgentAccountsPage() {
  const [accounts,      setAccounts]      = useState([]);
  const [carrierAgents, setCarrierAgents] = useState([]);
  const [carriers,      setCarriers]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [query,         setQuery]         = useState('');
  const [confirmId,     setConfirmId]     = useState(null);
  const [inviting,      setInviting]      = useState(null); // carrierAgentId being invited

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    setError(null);
    try {
      const [accRes, caRes, linesRes] = await Promise.all([
        fetch('/api/agent-accounts'),
        fetch('/api/carrier-agents'),
        fetch('/api/carriers'),
      ]);
      const [accData, caData, linesData] = await Promise.all([accRes.json(), caRes.json(), linesRes.json()]);
      if (!accRes.ok)   throw new Error(accData.error   || 'Failed to load accounts.');
      if (!caRes.ok)    throw new Error(caData.error    || 'Failed to load carrier agents.');
      setAccounts(accData.accounts     || []);
      setCarrierAgents(caData.agents   || []);
      setCarriers(linesData.carriers   || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const carrierAgentMap = useMemo(() => {
    const m = {};
    carrierAgents.forEach((ca) => { m[ca.id] = ca; });
    return m;
  }, [carrierAgents]);

  const carrierMap = useMemo(() => {
    const m = {};
    carriers.forEach((c) => { m[c.id] = c; });
    return m;
  }, [carriers]);

  // Carrier agents that don't yet have an active/invited portal account
  const uninvited = useMemo(() => {
    const invitedIds = new Set(accounts.map((a) => a.carrierAgentId).filter(Boolean));
    return carrierAgents.filter((ca) => !invitedIds.has(ca.id) && ca.email);
  }, [accounts, carrierAgents]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return accounts.filter((a) => {
      const ca = carrierAgentMap[a.carrierAgentId];
      return !q
        || (a.email || '').toLowerCase().includes(q)
        || (a.firstName || '').toLowerCase().includes(q)
        || (a.lastName  || '').toLowerCase().includes(q)
        || (ca?.name    || '').toLowerCase().includes(q);
    });
  }, [accounts, query, carrierAgentMap]);

  async function handleInvite(ca) {
    setInviting(ca.id);
    setError(null);
    try {
      const res  = await fetch('/api/auth/invite', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ carrierAgentId: ca.id, email: ca.email, agentName: ca.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send invite.');
      await fetchAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setInviting(null);
    }
  }

  async function handleDeactivate(id) {
    try {
      const res = await fetch(`/api/agent-accounts/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Failed to deactivate.');
      }
      setAccounts((prev) => prev.map((a) => a.id === id ? { ...a, status: 'inactive' } : a));
      setConfirmId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="flex flex-col gap-5 p-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight leading-tight">Agent Accounts</h1>
          <p className="text-[13px] mt-0.5" style={{ color: 'var(--text-2)' }}>
            Portal access for carrier agents — invite, monitor, and manage login accounts.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg px-4 py-2.5 text-[12.5px]"
          style={{ background: 'color-mix(in oklab, var(--red) 10%, transparent)', color: 'var(--red)', border: '1px solid color-mix(in oklab, var(--red) 25%, transparent)' }}>
          {error}
        </div>
      )}

      {/* KPI strip */}
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {[
          { label: 'Total Accounts',  value: accounts.length,                                         icon: 'users',       color: 'var(--blue)'  },
          { label: 'Active',          value: accounts.filter((a) => a.status === 'active').length,    icon: 'check-circle', color: 'var(--green)' },
          { label: 'Invite Pending',  value: accounts.filter((a) => a.status === 'invited').length,   icon: 'mail',        color: 'var(--amber)' },
        ].map((kpi) => (
          <div key={kpi.label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
              style={{ background: `color-mix(in oklab, ${kpi.color} 12%, transparent)`, color: kpi.color }}>
              <Icon name={kpi.icon} size={16} strokeWidth={1.75} />
            </div>
            <div>
              <div className="text-[22px] font-extrabold leading-none">{kpi.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Portal accounts table */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 p-3.5 border-b" style={{ borderColor: 'var(--border)' }}>
          <span className="text-[13px] font-bold flex-1">Portal Accounts</span>
          <div className="relative" style={{ width: 220 }}>
            <Icon name="search" size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            <input className="input" placeholder="Search name, email…" value={query}
              onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 32, fontSize: 12 }} />
          </div>
        </div>

        {loading && (
          <div className="h-0.5 w-full overflow-hidden" style={{ background: 'var(--border)' }}>
            <div className="h-full" style={{ width: '40%', background: 'var(--blue)', animation: 'progressBar 1.4s ease-in-out infinite' }} />
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="tbl" style={{ minWidth: 680 }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Linked Agent</th>
                <th>Status</th>
                <th>Invited</th>
                <th style={{ minWidth: 100 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)', fontSize: 13 }}>
                    {query ? 'No accounts match your search.' : 'No portal accounts yet. Invite a carrier agent below.'}
                  </td>
                </tr>
              ) : filtered.map((a) => {
                const ca      = carrierAgentMap[a.carrierAgentId];
                const stsCh   = STATUS_CHIP[a.status] || STATUS_CHIP.invited;
                const isConf  = confirmId === a.id;
                return (
                  <tr key={a.id}>
                    <td>
                      <div className="font-semibold text-[12.5px]">{a.firstName} {a.lastName}</div>
                    </td>
                    <td>
                      <span className="text-[12px] font-mono">{a.email}</span>
                    </td>
                    <td>
                      {ca ? (
                        <span className="text-[12px]">{ca.name}</span>
                      ) : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
                    </td>
                    <td>
                      <span className={`chip ${stsCh.cls}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                        {a.status === 'active' && <span className="pulse-dot" style={{ width: 5, height: 5 }} />}
                        {stsCh.label}
                      </span>
                    </td>
                    <td>
                      <span className="text-[11.5px] font-mono" style={{ color: 'var(--text-3)' }}>
                        {a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </span>
                    </td>
                    <td>
                      {isConf ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>Deactivate?</span>
                          <button onClick={() => handleDeactivate(a.id)} className="btn"
                            style={{ padding: '4px 10px', fontSize: 11, background: 'var(--red)', color: 'white', border: 'none' }}>Confirm</button>
                          <button onClick={() => setConfirmId(null)} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11 }}>Cancel</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 justify-end">
                          {a.status !== 'inactive' && (
                            <button onClick={() => handleInvite({ id: a.carrierAgentId, email: a.email, name: `${a.firstName} ${a.lastName}` })}
                              className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: 11 }}
                              title="Resend invite email">
                              <Icon name="send" size={12} />
                            </button>
                          )}
                          {a.status === 'active' && (
                            <button onClick={() => setConfirmId(a.id)} className="btn btn-ghost"
                              style={{ padding: '5px 10px', fontSize: 11, color: 'var(--red)' }}>
                              <Icon name="user-x" size={12} />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Uninvited carrier agents */}
      {uninvited.length > 0 && (
        <div className="card overflow-hidden">
          <div className="p-3.5 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="text-[13px] font-bold">Carrier Agents Without Portal Access</span>
            <span className="text-[11.5px] ml-2" style={{ color: 'var(--text-3)' }}>
              {uninvited.length} agent{uninvited.length !== 1 ? 's' : ''} — click Invite to send a portal link
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Shipping Line</th>
                  <th style={{ minWidth: 110 }}></th>
                </tr>
              </thead>
              <tbody>
                {uninvited.map((ca) => (
                  <tr key={ca.id}>
                    <td><span className="text-[12.5px] font-semibold">{ca.name}</span></td>
                    <td><span className="text-[12px] font-mono">{ca.email || <span style={{ color: 'var(--text-3)' }}>no email</span>}</span></td>
                    <td>
                      <span className="text-[12px]" style={{ color: 'var(--text-2)' }}>
                        {carrierMap[ca.carrierId]?.name || <span style={{ color: 'var(--text-3)' }}>—</span>}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleInvite(ca)}
                          disabled={!ca.email || inviting === ca.id}
                          className="btn btn-primary"
                          style={{ padding: '5px 14px', fontSize: 11 }}
                          title={!ca.email ? 'Add an email address to this agent first' : undefined}>
                          {inviting === ca.id ? 'Sending…' : <><Icon name="mail" size={12} /> Invite</>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
