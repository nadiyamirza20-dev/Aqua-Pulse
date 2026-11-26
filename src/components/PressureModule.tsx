import { useState } from 'react';
import { AlertTriangle, ArrowDownRight, Gauge, ShieldAlert } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { NORMAL_PRESSURE_THRESHOLD_PSI, psiToBar } from '../engine/simulationEngine';
import { PipelineSegment, PressureUnit, TelemetryPoint } from '../types/pipeline';
import { SegmentStatusLabel } from './StatusIndicator';

interface PressureModuleProps {
  segments: PipelineSegment[];
  telemetry: TelemetryPoint[];
  selectedSegmentId: string;
  onSelectSegment: (id: string) => void;
}

export function PressureModule({
  segments,
  telemetry,
  selectedSegmentId,
  onSelectSegment,
}: PressureModuleProps) {
  const [unit, setUnit] = useState<PressureUnit>('PSI');
  const segment = segments.find((s) => s.id === selectedSegmentId) ?? segments[0];

  const formatP = (psi: number) =>
    unit === 'PSI' ? `${psi.toFixed(1)} PSI` : `${psiToBar(psi).toFixed(2)} bar`;

  const thresholdValue =
    unit === 'PSI' ? NORMAL_PRESSURE_THRESHOLD_PSI : psiToBar(NORMAL_PRESSURE_THRESHOLD_PSI);

  const chartData = telemetry.map((pt) => ({
    timeShort: pt.timeShort,
    avgPressure: unit === 'PSI' ? pt.avgPressurePsi : psiToBar(pt.avgPressurePsi),
    minPressure: unit === 'PSI' ? pt.minPressurePsi : psiToBar(pt.minPressurePsi),
  }));

  const breachedSegments = segments.filter(
    (s) => s.pressureEndPsi < NORMAL_PRESSURE_THRESHOLD_PSI
  );
  const suddenDropSegments = segments.filter((s) => s.pressureDropRatePsiMin >= 1.2);

  return (
    <div className="space-y-6">
      {/* Header Control Bar */}
      <section className="glass-panel rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Hydraulic Pressure Telemetry &amp; Transient Detection
          </h2>
          <p className="text-xs text-slate-400">
            Simulated pressure transducers monitoring drops below {formatP(NORMAL_PRESSURE_THRESHOLD_PSI)}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-slate-800 self-start sm:self-auto">
          {(['PSI', 'bar'] as PressureUnit[]).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                unit === u
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </section>

      {/* Threshold Breach Callout */}
      {(breachedSegments.length > 0 || suddenDropSegments.length > 0) && (
        <section className="rounded-xl border border-rose-500/35 bg-rose-950/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold text-rose-200">
                Pressure Threshold / Transient Drop Alert
              </div>
              <p className="text-xs text-rose-200/80 mt-0.5">
                {breachedSegments.length > 0
                  ? `${breachedSegments.map((b) => b.code).join(', ')} dropped below the ${formatP(NORMAL_PRESSURE_THRESHOLD_PSI)} operational minimum.`
                  : `Rapid negative pressure transient detected on ${suddenDropSegments.map((s) => s.code).join(', ')}.`}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-rose-300 tabular-nums whitespace-nowrap">
            {breachedSegments.length} breached · {suddenDropSegments.length} transient
          </span>
        </section>
      )}

      {/* Selected Segment Pressure KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Inlet Pressure ({segment.code})</span>
            <Gauge className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-white">
            {formatP(segment.pressureStartPsi)}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Node: {segment.sensorStart.label}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Outlet Pressure ({segment.code})</span>
            <Gauge className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <div
            className={`mt-2.5 text-2xl font-bold font-mono tabular-nums ${
              segment.pressureEndPsi < NORMAL_PRESSURE_THRESHOLD_PSI
                ? 'text-rose-400'
                : 'text-white'
            }`}
          >
            {formatP(segment.pressureEndPsi)}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Baseline: {formatP(segment.baselinePressurePsi)}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pressure Drop Rate</span>
            <ArrowDownRight className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <div
            className={`mt-2.5 text-2xl font-bold font-mono tabular-nums ${
              segment.pressureDropRatePsiMin >= 1.2 ? 'text-amber-300' : 'text-white'
            }`}
          >
            {unit === 'PSI'
              ? `${segment.pressureDropRatePsiMin.toFixed(2)} PSI/min`
              : `${psiToBar(segment.pressureDropRatePsiMin).toFixed(3)} bar/min`}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            {segment.pressureDropRatePsiMin >= 1.2
              ? 'Sudden pressure drop detected'
              : 'Steady hydraulic gradient'}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Normal Threshold</span>
            <AlertTriangle className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-cyan-300">
            {formatP(NORMAL_PRESSURE_THRESHOLD_PSI)}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Minimum municipal service head
          </div>
        </div>
      </section>

      {/* Live Pressure Graph */}
      <section className="glass-panel rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Real-Time Network Pressure Profile ({unit})
            </h3>
            <p className="text-xs text-slate-400">
              Network average vs minimum sector node pressure with threshold guard line
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-cyan-400 inline-block" aria-hidden="true" />
              Average ({unit})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-rose-400 inline-block" aria-hidden="true" />
              Minimum ({unit})
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="avgP" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="timeShort" stroke="#94a3b8" fontSize={11} />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                domain={unit === 'PSI' ? [25, 75] : [1.8, 5.2]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#091529',
                  border: '1px solid rgba(56,189,248,0.28)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#f8fafc',
                }}
              />
              <ReferenceLine
                y={thresholdValue}
                stroke="#f59e0b"
                strokeDasharray="5 5"
                label={{
                  value: `Min ${thresholdValue} ${unit}`,
                  fill: '#fbbf24',
                  fontSize: 11,
                  position: 'insideBottomRight',
                }}
              />
              <Area
                type="monotone"
                dataKey="avgPressure"
                name={`Avg Pressure (${unit})`}
                stroke="#06b6d4"
                strokeWidth={2}
                fill="url(#avgP)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="minPressure"
                name={`Min Pressure (${unit})`}
                stroke="#f43f5e"
                strokeWidth={2}
                fillOpacity={0}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Per-Segment Pressure Grid */}
      <section className="glass-panel rounded-xl p-5">
        <h3 className="text-base font-semibold text-white mb-3">
          Segment Pressure Gradient Inspection
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {segments.map((s) => {
            const belowThreshold = s.pressureEndPsi < NORMAL_PRESSURE_THRESHOLD_PSI;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSegment(s.id)}
                className={`p-4 rounded-lg border text-left transition-colors ${
                  s.id === segment.id
                    ? 'bg-cyan-500/10 border-cyan-400/50'
                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{s.code}</span>
                  <SegmentStatusLabel status={s.status} />
                </div>
                <div className="mt-2 flex items-baseline justify-between font-mono tabular-nums">
                  <span
                    className={`text-lg font-bold ${
                      belowThreshold ? 'text-rose-400' : 'text-cyan-200'
                    }`}
                  >
                    {formatP(s.pressureEndPsi)}
                  </span>
                  <span className="text-xs text-slate-400">
                    Δ {(s.pressureStartPsi - s.pressureEndPsi).toFixed(1)} PSI drop
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
