'use client';

import { useState, useEffect } from 'react';
import Icon        from '@/components/ui/Icon';
import AgentTable  from './AgentTable';
import AgentDrawer from './AgentDrawer';

export default function AgentsPage() {
  const [agents,        setAgents]        = useState([]);
  const [shippingLines, setShippingLines] = useState([]);
  const [drawerMode,    setDrawerMode]    = useState(null);   // 'add' | 'edit' | null
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [saving,        setSaving]        = useState(false);
  const [error,         setError]         = useState(null);

  const [agentAccounts, setAgentAccounts] = useState([]);

  // ── Fetch all datasets on mount ───────────────────────────────────────────────
  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    setError(null);
    try {
      const [agentsRes, linesRes, accountsRes] = await Promise.all([
        fetch('/api/carrier-agents'),
        fetch('/api/carriers'),
        fetch('/api/agent-accounts'),
      ]);
      const [agentsData, linesData, accountsData] = await Promise.all([
        agentsRes.json(),
        linesRes.json(),
        accountsRes.ok ? accountsRes.json() : Promise.resolve({ accounts: [] }),
      ]);
      if (!agentsRes.ok) throw new Error(agentsData.error || 'Failed to load agents.');
      if (!linesRes.ok)  throw new Error(linesData.error  || 'Failed to load shipping lines.');
      setAgents(agentsData.agents       || []);
      setShippingLines(linesData.carriers   || []);
      setAgentAccounts(accountsData.accounts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleInvite(agent) {
    try {
      const res  = await fetch('/api/auth/invite', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ carrierAgentId: agent.id, email: agent.email, agentName: agent.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send invite.');
      setAgentAccounts((prev) => {
        const exists = prev.find((a) => a.agentId === agent.id);
        return exists ? prev : [...prev, data.account];
      });
    } catch (err) {
      setError(err.message);
    }
  }

  // ── CRUD handlers ────────────────────────────────────────────────────────────
  function openAdd() {
    setSelectedAgent(null);
    setDrawerMode('add');
  }

  function openEdit(agent) {
    setSelectedAgent(agent);
    setDrawerMode('edit');
  }

  function closeDrawer() {
    setDrawerMode(null);
    setSelectedAgent(null);
  }

  async function handleSave(formData) {
    setSaving(true);
    setError(null);
    try {
      if (drawerMode === 'add') {
        const res  = await fetch('/api/carrier-agents', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create agent.');
        setAgents((prev) => [...prev, data.agent]);
      } else if (drawerMode === 'edit' && selectedAgent) {
        const res  = await fetch(`/api/carrier-agents/${selectedAgent.id}`, {
          method:  'PUT',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update agent.');
        setAgents((prev) => prev.map((a) => (a.id === selectedAgent.id ? data.agent : a)));
      }
      closeDrawer();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/carrier-agents/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete agent.');
      }
      setAgents((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  // ── Stats ────────────────────────────────────────────────────────────────────
  const activeCount   = agents.filter((a) => a.status === 'active').length;
  const carrierCount  = new Set(agents.map((a) => a.carrierId)).size;

  return (
    <div>
      {/* Page heading */}
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="tag">CARRIER AGENTS</div>
            <span className="chip chip-blue" style={{ fontSize: 9, padding: '2px 8px' }}>
              <span className="pulse-dot" style={{ width: 5, height: 5, background: 'var(--blue)' }} />
              {activeCount} active
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Carrier Agents</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Manage your carrier contacts — agents, account managers, and pricing representatives.
          </p>
        </div>
        <button onClick={openAdd} className="btn btn-primary whitespace-nowrap shrink-0">
          <Icon name="plus" size={13} /> Add agent
        </button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Total Agents',       value: agents.length,  icon: 'users',          color: 'var(--text)' },
          { label: 'Active Agents',      value: activeCount,    icon: 'user-check',     color: 'var(--green)' },
          { label: 'Carriers Covered',   value: carrierCount,   icon: 'building-2',     color: 'var(--blue)' },
        ].map((k) => (
          <div key={k.label} className="card p-4 flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
              style={{ background: `color-mix(in oklab, ${k.color} 12%, transparent)` }}
            >
              <Icon name={k.icon} size={16} style={{ color: k.color }} />
            </div>
            <div>
              <div className="text-[22px] font-extrabold font-mono leading-none">{k.value}</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-2)' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Error banner */}
      {error && (
        <div
          className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3 text-[12.5px]"
          style={{
            background: 'color-mix(in oklab, var(--red) 10%, transparent)',
            border: '1px solid color-mix(in oklab, var(--red) 30%, transparent)',
          }}
        >
          <Icon name="alert-circle" size={15} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto btn btn-ghost" style={{ padding: 4 }}>
            <Icon name="x" size={13} />
          </button>
        </div>
      )}

      {/* Table */}
      <AgentTable
        agents={agents}
        shippingLines={shippingLines}
        agentAccounts={agentAccounts}
        onEdit={openEdit}
        onDelete={handleDelete}
        onInvite={handleInvite}
        loading={loading}
      />

      {/* Add / Edit drawer */}
      <AgentDrawer
        mode={drawerMode}
        agent={selectedAgent}
        shippingLines={shippingLines}
        onClose={closeDrawer}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
