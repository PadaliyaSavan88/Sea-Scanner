'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import Footer from '@/components/layout/Footer';
import DashboardView from '@/components/dashboard/DashboardView';
import PricingEnginePage from '@/components/pricing-engine/PricingEnginePage';
import CarriersPage  from '@/components/carriers/CarriersPage';
import AgentsPage    from '@/components/carriers/AgentsPage';
import ClientsPage   from '@/components/crm/ClientsPage';
import LeadsPage     from '@/components/crm/LeadsPage';
import RFQsPage          from '@/components/rfq/RFQsPage';
import AgentAccountsPage from '@/components/agent/AgentAccountsPage';
import QuotationsPage    from '@/components/quotations/QuotationsPage';

export default function Page() {
  const [theme,      setTheme]      = useState('light');
  const [active,     setActive]     = useState('Dashboard');
  const [rfqPrefill, setRfqPrefill] = useState(null);

  // Hydrate from localStorage after mount (SSR-safe)
  useEffect(() => {
    const storedTheme = localStorage.getItem('susea-theme');
    if (storedTheme) setTheme(storedTheme);
    const storedTab = localStorage.getItem('susea-tab');
    if (storedTab) setActive(storedTab);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('susea-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('susea-tab', active);
    window.scrollTo({ top: 0 });
  }, [active]);

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  function handleCreateRFQ(lead) {
    setRfqPrefill(lead);
    setActive('RFQs');
  }

  return (
    <div className="page-bg relative">
      <div className="absolute inset-0 grid-overlay opacity-30 pointer-events-none" />
      <div className="relative flex gap-4 p-4 min-h-screen">
        <Sidebar active={active} onNav={setActive} />
        <main className="flex-1 min-w-0">
          <Topbar theme={theme} onToggleTheme={toggle} active={active} />
          {active === 'Pricing Engine'  ? <PricingEnginePage />
            : active === 'Quotations'      ? <QuotationsPage />
            : active === 'Clients'        ? <ClientsPage />
            : active === 'Leads'          ? <LeadsPage onCreateRFQ={handleCreateRFQ} />
            : active === 'RFQs'           ? <RFQsPage prefill={rfqPrefill} onPrefillConsumed={() => setRfqPrefill(null)} />
            : active === 'Shipping Lines' ? <CarriersPage />
            : active === 'Carrier Agents'  ? <AgentsPage />
            : active === 'Agent Accounts'  ? <AgentAccountsPage />
            : <DashboardView />
          }
          <Footer />
        </main>
      </div>
    </div>
  );
}
