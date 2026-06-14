'use client';

import { useState, useEffect } from 'react';
import AdminLayout       from '@/components/admin/AdminLayout';
import DashboardScreen   from '@/components/admin/DashboardScreen';
import OrgsScreen        from '@/components/admin/OrgsScreen';
import PlansScreen       from '@/components/admin/PlansScreen';
import SuperAdminsScreen from '@/components/admin/SuperAdminsScreen';

const TABS = ['Dashboard', 'Organisations', 'Plans', 'Super Admins'];

export default function AdminPage() {
  const [active, setActive] = useState('Dashboard');
  const [me,     setMe]     = useState(null);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d) => { if (d.email) setMe(d); }).catch(() => {});
    const stored = sessionStorage.getItem('susea-admin-tab');
    if (stored && TABS.includes(stored)) setActive(stored);
  }, []);

  function nav(tab) {
    setActive(tab);
    sessionStorage.setItem('susea-admin-tab', tab);
  }

  return (
    <AdminLayout active={active} onNav={nav} me={me}>
      {active === 'Organisations'  ? <OrgsScreen /> :
       active === 'Plans'          ? <PlansScreen /> :
       active === 'Super Admins'   ? <SuperAdminsScreen me={me} /> :
       <DashboardScreen onNav={nav} />}
    </AdminLayout>
  );
}
