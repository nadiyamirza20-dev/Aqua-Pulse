import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Droplets,
  Gauge,
  MapPin,
  Ruler,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SIMULATION_PRESETS } from '../engine/simulationEngine';
import {
  NavigationTab,
  PipelineSegment,
  SimulationPresetId,
  TelemetryPoint,
} from '../types/pipeline';
import { SegmentStatusLabel, SeverityLabel } from './StatusIndicator';

interface OverviewDashboardProps {
  segments: PipelineSegment[];
  telemetry: TelemetryPoint[];
  preset: SimulationPresetId;
  onPresetChange: (preset: SimulationPresetId) => void;
  isLive: boolean;
  onNavigate: (tab: NavigationTab) => void;
  onInspectSegment: (segmentId: string) => void;
}

export function OverviewDashboard({
  segments,
  telemetry,
  preset,
  onPresetChange,
  isLive,
  onNavigate,
  onInspectSegment,
}: OverviewDashboardProps) {
  const totalLengthKm = segments.reduce((sum, s) => sum + s.lengthKm, 0);
  const detectedLeaks = segments.filter((s) => s.status === 'leak').length;
  const suspiciousCount = segments.filter((s) => s.status === 'suspicious').length;
  const activeSegments = segments.length;
  const latest = telemetry[telemetry.length - 1];
  const waterLossLpm = latest?.estimatedLossLpm ?? 0;
  const dailyWaterLossM3 = Math.round(((waterLossLpm * 60 * 24) / 1000) * 10) / 10;
  const healthScore = latest?.healthScore ?? 100;

  return (
    <div className="space-y-6">
      {/* Operational Scenario Switcher */}
      <section className="glass-panel rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Simulated Network Scenario Control
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {SIMULATION_PRESETS.find((p) => p.id === preset)?.summary}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-900/80 border border-slate-800">
            {SIMULATION_PRESETS.map((item) => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onPresetChange(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    active
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6 Core Dashboard KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Pipeline Monitored</span>
            <Ruler className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-white">
              {totalLengthKm.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-cyan-300">km</span>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            {activeSegments} trunk &amp; sub-main segments · 12 acoustic/flow nodes
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Number of Detected Leaks</span>
            <AlertTriangle
              className={`w-4 h-4 ${detectedLeaks > 0 ? 'text-rose-400' : 'text-emerald-400'}`}
              aria-hidden="true"
            />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold font-mono tabular-nums ${
                detectedLeaks > 0 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {detectedLeaks}
            </span>
            <span className="text-xs font-mono text-slate-400">
              active · {suspiciousCount} suspicious
            </span>
          </div>
          <div className="mt-2">
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
            >
              <span>Locate on pipeline map</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Pipeline Status</span>
            <Activity className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-white">
              {activeSegments}/{activeSegments}
            </span>
            <span className="text-xs font-mono text-emerald-400">Mains Pressurized</span>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            Avg line pressure {latest?.avgPressurePsi.toFixed(1) ?? '60.0'} PSI · Min{' '}
            {latest?.minPressurePsi.toFixed(1) ?? '55.0'} PSI
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Estimated Water Loss</span>
            <Droplets className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold font-mono tabular-nums ${
                waterLossLpm > 30 ? 'text-amber-300' : 'text-white'
              }`}
            >
              {waterLossLpm.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">L/min</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 font-mono tabular-nums">
            Projected daily loss: {dailyWaterLossM3.toFixed(1)} m³/day
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Overall Pipeline Health</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold font-mono tabular-nums ${
                healthScore >= 90
                  ? 'text-emerald-400'
                  : healthScore >= 75
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }`}
            >
              {healthScore.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-400">composite index</span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                healthScore >= 90
                  ? 'bg-emerald-400'
                  : healthScore >= 75
                  ? 'bg-amber-400'
                  : 'bg-rose-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, healthScore))}%` }}
            />
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Real-Time Monitoring Status</span>
            <Gauge className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isLive ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              aria-hidden="true"
            />
            <span className="text-xl font-bold text-white">
              {isLive ? 'Streaming (Simulated)' : 'Paused by Operator'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-400 font-mono tabular-nums">
            Peak Acoustic {latest?.peakAcousticDb.toFixed(1) ?? '38.0'} dB · Update 1.5s
          </div>
        </div>
      </section>

      {/* Dual Telemetry Chart Row */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="glass-panel rounded-xl p-5 xl:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                Multi-Sensor Network Telemetry
              </h3>
              <p className="text-xs text-slate-400">
                Live simulated water loss (L/min) vs minimum sector pressure (PSI)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-cyan-400 inline-block" aria-hidden="true" />
                Water Loss (L/min)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-sky-400 inline-block" aria-hidden="true" />
                Min Pressure (PSI)
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetry} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="lossGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="pressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="timeShort"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    border: '1px solid rgba(56,189,248,0.28)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="estimatedLossLpm"
                  name="Water Loss (L/min)"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fill="url(#lossGrad)"
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="minPressurePsi"
                  name="Min Pressure (PSI)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#pressGrad)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Priority Summary */}
        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">
              Priority Diagnostics
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Highest-risk segments ranked by prototype AI fusion
            </p>
            <div className="mt-4 divide-y divide-slate-800/80">
              {[...segments]
                .sort((a, b) => b.leakProbability - a.leakProbability)
                .slice(0, 4)
                .map((seg) => (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => onInspectSegment(seg.id)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-800/35 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {seg.code} · {seg.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                        <SegmentStatusLabel status={seg.status} />
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {seg.flowLossLpm.toFixed(1)} L/min
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`text-sm font-mono font-bold tabular-nums ${
                          seg.leakProbability >= 65
                            ? 'text-rose-400'
                            : seg.leakProbability >= 40
                            ? 'text-amber-300'
                            : 'text-emerald-400'
                        }`}
                      >
                        {seg.leakProbability}%
                      </div>
                      <div className="text-[11px] text-slate-400">Leak Prob.</div>
                    </div>
                  </button>
                ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ai-detection')}
            className="mt-4 w-full py-2 px-4 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-xs font-semibold text-cyan-200 transition-colors flex items-center justify-center gap-2"
          >
            <span>Open AI Anomaly Engine</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Monitored Pipeline Segments Table */}
      <section className="glass-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Sector-by-Sector Pipeline Telemetry
            </h3>
            <p className="text-xs text-slate-400">
              Click any segment row to localize it directly on the interactive pipeline map
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Interactive Map View</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                <th className="py-2.5 pr-4">Segment</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Acoustic</th>
                <th className="py-2.5 px-3 text-right">Pressure</th>
                <th className="py-2.5 px-3 text-right">Flow Loss</th>
                <th className="py-2.5 px-3 text-right">AI Prob.</th>
                <th className="py-2.5 pl-3">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {segments.map((seg) => (
                <tr
                  key={seg.id}
                  onClick={() => onInspectSegment(seg.id)}
                  className="hover:bg-cyan-500/5 cursor-pointer transition-colors"
                >
                  <td className="py-3 pr-4">
                    <div className="font-medium text-white">{seg.code} · {seg.name}</div>
                    <div className="text-xs text-slate-400">
                      {seg.sector} · {seg.lengthKm} km · {seg.material}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <SegmentStatusLabel status={seg.status} />
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                    {seg.acousticStrengthDb.toFixed(1)} dB
                    <div className="text-[11px] text-slate-400">{seg.acousticFreqHz} Hz</div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                    {seg.pressureEndPsi.toFixed(1)} PSI
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                    {seg.flowLossLpm.toFixed(1)} L/min
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-cyan-300">
                    {seg.leakProbability}%
                  </td>
                  <td className="py-3 pl-3">
                    <SeverityLabel severity={seg.severity} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
