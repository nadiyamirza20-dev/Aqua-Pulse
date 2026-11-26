import { Activity, ArrowLeftRight, Droplets, TrendingDown } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FLOW_TOLERANCE_LPM } from '../engine/simulationEngine';
import { PipelineSegment, TelemetryPoint } from '../types/pipeline';
import { SegmentStatusLabel } from './StatusIndicator';

interface FlowModuleProps {
  segments: PipelineSegment[];
  telemetry: TelemetryPoint[];
}

const HISTORICAL_24H_FLOW = [
  { hour: '00:00', inletLpm: 5820, outletLpm: 5790 },
  { hour: '04:00', inletLpm: 4610, outletLpm: 4515 },
  { hour: '08:00', inletLpm: 8940, outletLpm: 8780 },
  { hour: '12:00', inletLpm: 9420, outletLpm: 9240 },
  { hour: '16:00', inletLpm: 8810, outletLpm: 8635 },
  { hour: '20:00', inletLpm: 9120, outletLpm: 8930 },
];

export function FlowModule({ segments, telemetry }: FlowModuleProps) {
  const totalInlet = segments.reduce((sum, s) => sum + s.flowInletLpm, 0);
  const totalOutlet = segments.reduce((sum, s) => sum + s.flowOutletLpm, 0);
  const totalDiff = Math.max(0, totalInlet - totalOutlet);
  const anomalousSegments = segments.filter((s) => s.flowLossLpm > FLOW_TOLERANCE_LPM);
  const hourlyLossLiters = Math.round(totalDiff * 60);
  const dailyLossM3 = Math.round(((totalDiff * 60 * 24) / 1000) * 10) / 10;

  const comparisonData = segments.map((s) => ({
    code: s.code,
    inlet: s.flowInletLpm,
    outlet: s.flowOutletLpm,
    loss: s.flowLossLpm,
  }));

  return (
    <div className="space-y-6">
      {/* Flow KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Aggregate Inlet Flow</span>
            <Activity className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              {totalInlet.toFixed(0)}
            </span>
            <span className="text-xs font-mono text-slate-400">L/min</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Measured across {segments.length} ultrasonic flow meters
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Aggregate Outlet Flow</span>
            <ArrowLeftRight className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              {totalOutlet.toFixed(0)}
            </span>
            <span className="text-xs font-mono text-slate-400">L/min</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Delivered downstream volume
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Unaccounted Flow Loss</span>
            <TrendingDown className="w-4 h-4 text-rose-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                totalDiff > 45 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {totalDiff.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">L/min</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums">
            {hourlyLossLiters.toLocaleString()} L/hr · {dailyLossM3} m³/day
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Flow Anomalies</span>
            <Droplets className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              {anomalousSegments.length}
            </span>
            <span className="text-xs text-slate-400">
              segments &gt; {FLOW_TOLERANCE_LPM} L/min ΔQ
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-400 truncate">
            {anomalousSegments.length > 0
              ? anomalousSegments.map((s) => s.code).join(', ')
              : 'All mass-balance ratios nominal'}
          </div>
        </div>
      </section>

      {/* Inlet vs Outlet Bar Chart & Historical 24h Flow */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="glass-panel rounded-xl p-5">
          <h3 className="text-base font-semibold text-white">
            Inlet vs Outlet Flow Comparison (L/min)
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Simulated ultrasonic meter comparison per pipeline segment
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="code" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    border: '1px solid rgba(56,189,248,0.28)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="inlet" name="Inlet (L/min)" fill="#06b6d4" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="outlet" name="Outlet (L/min)" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <h3 className="text-base font-semibold text-white">
            24-Hour Historical Flow &amp; Live Differential
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Diurnal municipal demand curve vs outlet delivery (simulated archive)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={HISTORICAL_24H_FLOW} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    border: '1px solid rgba(56,189,248,0.28)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="inletLpm" name="Inlet Flow (L/min)" stroke="#22d3ee" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="outletLpm" name="Outlet Flow (L/min)" stroke="#38bdf8" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Live Flow Loss Trend & Segment Breakdown Table */}
      <section className="glass-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Segment Mass-Balance Differential Table
            </h3>
            <p className="text-xs text-slate-400">
              Differences exceeding {FLOW_TOLERANCE_LPM} L/min indicate probable un-metered leakage
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            Live sample count: {telemetry.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                <th className="py-2.5 pr-4">Segment</th>
                <th className="py-2.5 px-3 text-right">Inlet Flow</th>
                <th className="py-2.5 px-3 text-right">Outlet Flow</th>
                <th className="py-2.5 px-3 text-right">Differential (ΔQ)</th>
                <th className="py-2.5 px-3 text-right">Est. Daily Loss</th>
                <th className="py-2.5 pl-3">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {segments.map((s) => {
                const isAnomaly = s.flowLossLpm > FLOW_TOLERANCE_LPM;
                const dailyLiters = Math.round(s.flowLossLpm * 60 * 24);
                return (
                  <tr key={s.id} className="hover:bg-slate-800/30">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-white">{s.code} · {s.name}</div>
                      <div className="text-xs text-slate-400">{s.diameterMm} mm {s.material}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                      {s.flowInletLpm.toFixed(1)} L/min
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                      {s.flowOutletLpm.toFixed(1)} L/min
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono font-semibold tabular-nums ${
                        isAnomaly ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      -{s.flowLossLpm.toFixed(1)} L/min
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300">
                      {dailyLiters.toLocaleString()} L/day
                    </td>
                    <td className="py-3 pl-3">
                      <SegmentStatusLabel status={s.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
