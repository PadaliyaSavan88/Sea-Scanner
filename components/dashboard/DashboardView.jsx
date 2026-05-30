'use client';

import Icon from '@/components/ui/Icon';
import KpiRow from './KpiRow';
import SurchargeStrip from './SurchargeStrip';
import PricingEngineWidget from './PricingEngineWidget';
import CarrierTable from './CarrierTable';
import PricingTrends from './PricingTrends';
import TradeMap from './TradeMap';
import VolumeBars from './VolumeBars';
import MarginDonut from './MarginDonut';
import Integrations from './Integrations';
import CarrierPerformance from './CarrierPerformance';
import AiAssistant from './AiAssistant';
import TariffUpload from './TariffUpload';
import QuotationWorkflow from './QuotationWorkflow';

export default function DashboardView() {
  return (
    <>
      {/* Page heading */}
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <div className="tag">PRICING OS · DASHBOARD</div>
            <span className="chip chip-green whitespace-nowrap">
              <span className="pulse-dot" style={{ width: 5, height: 5 }} /> All systems normal
            </span>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Good morning, Arjun.</h1>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            Rates for <span className="font-semibold" style={{ color: 'var(--text)' }}>9 carriers</span> refreshed at 09:14 GMT.
            Susea AI flagged <span style={{ color: 'var(--amber)' }}>3 anomalies</span> overnight — pre-Eid front-loading wound down on <span style={{ color: 'var(--text)' }}>INNSA→AEJEA</span>.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button className="btn whitespace-nowrap"><Icon name="calendar" size={13} /> Jun 03 – Jun 17</button>
          <button className="btn whitespace-nowrap"><Icon name="filter" size={13} /> Workspace · All</button>
          <button className="btn btn-accent whitespace-nowrap"><Icon name="radar" size={13} /> New rate request</button>
        </div>
      </div>

      <KpiRow />
      <div className="mb-5"><SurchargeStrip /></div>
      <PricingEngineWidget />
      <CarrierTable />

      <div className="grid grid-cols-12 gap-4 mb-5">
        <div className="col-span-12 lg:col-span-7"><PricingTrends /></div>
        <div className="col-span-12 lg:col-span-5"><TradeMap /></div>
      </div>
      <div className="grid grid-cols-12 gap-4 mb-5">
        <div className="col-span-12 lg:col-span-5"><VolumeBars /></div>
        <div className="col-span-12 lg:col-span-4"><MarginDonut /></div>
        <div className="col-span-12 lg:col-span-3"><Integrations /></div>
      </div>
      <div className="grid grid-cols-12 gap-4 mb-5">
        <div className="col-span-12 lg:col-span-7"><CarrierPerformance /></div>
        <div className="col-span-12 lg:col-span-5"><AiAssistant /></div>
      </div>
      <div className="grid grid-cols-12 gap-4 mb-5">
        <div className="col-span-12 lg:col-span-5"><TariffUpload /></div>
        <div className="col-span-12 lg:col-span-7"><QuotationWorkflow /></div>
      </div>
    </>
  );
}
