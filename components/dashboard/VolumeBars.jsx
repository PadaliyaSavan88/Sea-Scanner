import Icon from '@/components/ui/Icon';
import BarChart from '@/components/ui/BarChart';

const data = [
  { label: 'Jan', value: 38120 }, { label: 'Feb', value: 41200 }, { label: 'Mar', value: 39800 },
  { label: 'Apr', value: 44300 }, { label: 'May', value: 46950 }, { label: 'Jun', value: 48210 },
  { label: 'Jul', value: 45100 }, { label: 'Aug', value: 49200 }, { label: 'Sep', value: 51800 },
  { label: 'Oct', value: 50100 }, { label: 'Nov', value: 53400 }, { label: 'Dec', value: 56700 },
];

export default function VolumeBars() {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="tag mb-1">SHIPMENT VOLUME · TEU</div>
          <div className="text-[16px] font-bold">Monthly throughput</div>
        </div>
        <span className="chip chip-green"><Icon name="trending-up" size={11} /> +8.9% MoM</span>
      </div>
      <BarChart data={data} height={170} color="var(--blue)" />
    </div>
  );
}
