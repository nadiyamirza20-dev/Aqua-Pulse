import { BrainCircuit, CheckCircle2, Info, RotateCcw, Sliders, Wrench } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DetectionWeights, PipelineSegment } from '../types/pipeline';
import { SegmentStatusLabel, SeverityLabel } from './StatusIndicator';

interface AiDetectionModuleProps {
  segments: PipelineSegment[];
  weights: DetectionWeights;
  onUpdateWeights: (weights: DetectionWeights) => void;
  onResetWeights: () => void;
  onInjectFault: (segmentId: string, intensity: number) => void;
  onNavigateToMap: (segmentId: string) => void;
}

export function AiDetectionModule({
  segments,
  weights,
  onUpdateWeights,
  onResetWeights,
  onInjectFault,
  onNavigateToMap,
}: AiDetectionModuleProps) {
  const sorted = [...segments].sort((a, b) => b.leakProbability - a.leakProbability);
  const flagged = sorted.filter((s) => s.status !== 'normal');

  const chartData = segments.map((s) => ({
    code: s.code,
    probability: s.leakProbability,
    status: s.status,
  }));

  return (
    <div className="space-y-6">
      {/* Prototype Algorithm Transparency Banner */}
      <section className="glass-panel rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-slate-300 leading-relaxed">
          <span className="font-semibold text-white">Prototype Anomaly-Detection Model:</span>{' '}
          This engine fuses simulated acoustic spectral energy (dB &amp; Hz), hydraulic pressure
          deficit (PSI &amp; ΔP/Δt), and ultrasonic flow mass-balance differential (L/min) using a
          tunable weighted scoring function. Figures represent simulated telemetry rather than live
          municipal SCADA hardware.
        </div>
      </section>

      {/* Algorithm Weight Calibration + Live Fault Injector */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-white">
                Multi-Sensor Fusion Weights
              </h2>
            </div>
            <button
              type="button"
              onClick={onResetWeights}
              className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Acoustic Emission Weight</span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  {Math.round(weights.acousticWeight * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.8}
                step={0.05}
                value={weights.acousticWeight}
                onChange={(e) =>
                  onUpdateWeights({ ...weights, acousticWeight: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400"
                aria-label="Acoustic emission weight"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Pressure Gradient Weight</span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  {Math.round(weights.pressureWeight * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.8}
                step={0.05}
                value={weights.pressureWeight}
                onChange={(e) =>
                  onUpdateWeights({ ...weights, pressureWeight: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400"
                aria-label="Pressure gradient weight"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Flow Differential Weight</span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  {Math.round(weights.flowWeight * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.8}
                step={0.05}
                value={weights.flowWeight}
                onChange={(e) =>
                  onUpdateWeights({ ...weights, flowWeight: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400"
                aria-label="Flow differential weight"
              />
            </div>

            <div className="pt-2 border-t border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Leak Alert Trigger Threshold</span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {weights.alertThresholdPercent}%
                </span>
              </div>
              <input
                type="range"
                min={35}
                max={85}
                step={1}
                value={weights.alertThresholdPercent}
                onChange={(e) =>
                  onUpdateWeights({
                    ...weights,
                    alertThresholdPercent: parseInt(e.target.value, 10),
                  })
                }
                className="w-full accent-amber-400"
                aria-label="Leak alert probability threshold"
              />
            </div>
          </div>
        </div>

        {/* Leak Probability Comparison Chart */}
        <div className="glass-panel rounded-xl p-5 xl:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                Fused Leak Probability by Pipeline Segment
              </h3>
              <p className="text-xs text-slate-400">
                Real-time prototype anomaly score against the {weights.alertThresholdPercent}% alert threshold
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 tabular-nums">
              <BrainCircuit className="w-4 h-4" aria-hidden="true" />
              <span>{flagged.length} anomalous segments</span>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="code" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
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
                  y={weights.alertThresholdPercent}
                  stroke="#f43f5e"
                  strokeDasharray="4 4"
                  label={{
                    value: `Alert ${weights.alertThresholdPercent}%`,
                    fill: '#fb7185',
                    fontSize: 10,
                    position: 'right',
                  }}
                />
                <Bar dataKey="probability" name="Leak Probability (%)" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.status === 'leak'
                          ? '#f43f5e'
                          : entry.status === 'suspicious'
                          ? '#f59e0b'
                          : '#10b981'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* AI Diagnostic Assessments & Recommendations */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-white">
            Automated Pattern Recognition &amp; Field Recommendations
          </h3>
          <span className="text-xs text-slate-400">
            Test fault detection directly using simulated leak injection controls
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sorted.map((seg) => (
            <div key={seg.id} className="glass-panel rounded-xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {seg.code} · {seg.name}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                      <SegmentStatusLabel status={seg.status} />
                      <span aria-hidden="true">·</span>
                      <SeverityLabel severity={seg.severity} />
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-2xl font-bold font-mono tabular-nums ${
                        seg.status === 'leak'
                          ? 'text-rose-400'
                          : seg.status === 'suspicious'
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                      }`}
                    >
                      {seg.leakProbability}%
                    </div>
                    <div className="text-[11px] text-slate-400">Confidence Score</div>
                  </div>
                </div>

                {/* Sensor Summary Line */}
                <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums text-slate-300">
                  <div>
                    <span className="text-slate-400 block text-[11px] font-sans">Acoustic</span>
                    {seg.acousticStrengthDb.toFixed(1)} dB · {seg.acousticFreqHz} Hz
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px] font-sans">Pressure</span>
                    {seg.pressureEndPsi.toFixed(1)} PSI
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px] font-sans">Flow Loss</span>
                    {seg.flowLossLpm.toFixed(1)} L/min
                  </div>
                </div>

                {/* Abnormal Patterns */}
                <div className="mt-3 space-y-1.5">
                  <div className="text-xs font-medium text-slate-400">Detected Patterns</div>
                  {seg.abnormalPatterns.length > 0 ? (
                    <ul className="space-y-1 text-xs text-slate-200">
                      {seg.abnormalPatterns.map((pat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-400 mt-0.5" aria-hidden="true">
                            ▸
                          </span>
                          <span>{pat}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400/90">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>All acoustic, pressure, and flow features match normal baseline.</span>
                    </div>
                  )}
                </div>

                {/* Recommendation */}
                <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-start gap-2 text-xs text-cyan-100/90">
                  <Wrench className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{seg.recommendation}</span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onInjectFault(seg.id, seg.injectedFaultIntensity > 0 ? 0 : 0.85)
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      seg.injectedFaultIntensity > 0
                        ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40 hover:bg-rose-500/30'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    {seg.injectedFaultIntensity > 0 ? 'Clear Simulated Fault' : 'Simulate Leak Fault'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToMap(seg.id)}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-xs font-medium text-cyan-200 transition-colors whitespace-nowrap"
                >
                  Inspect on Map
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
