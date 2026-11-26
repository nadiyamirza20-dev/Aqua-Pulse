import { useState } from 'react';
import { Crosshair, Maximize2, Minimize2, RotateCcw, Wrench } from 'lucide-react';
import { Coordinates, PipelineSegment } from '../types/pipeline';
import { SegmentStatusLabel, SeverityLabel } from './StatusIndicator';

interface LocalizationMapProps {
  segments: PipelineSegment[];
  selectedSegmentId: string;
  onSelectSegment: (id: string) => void;
  onInjectFault: (segmentId: string, intensity: number) => void;
}

function interpolateAlongPath(path: Coordinates[], ratio: number): Coordinates {
  if (path.length === 0) return { x: 0, y: 0 };
  if (path.length === 1) return path[0];

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const dx = path[i + 1].x - path[i].x;
    const dy = path[i + 1].y - path[i].y;
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    total += len;
  }

  let target = Math.max(0, Math.min(1, ratio)) * total;
  for (let i = 0; i < segLengths.length; i++) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const localRatio = segLengths[i] > 0 ? target / segLengths[i] : 0;
      return {
        x: path[i].x + (path[i + 1].x - path[i].x) * localRatio,
        y: path[i].y + (path[i + 1].y - path[i].y) * localRatio,
      };
    }
    target -= segLengths[i];
  }

  return path[path.length - 1];
}

export function LocalizationMap({
  segments,
  selectedSegmentId,
  onSelectSegment,
  onInjectFault,
}: LocalizationMapProps) {
  const [zoom, setZoom] = useState(1);
  const [filterMode, setFilterMode] = useState<'all' | 'anomalies'>('all');
  const selected = segments.find((s) => s.id === selectedSegmentId) ?? segments[0];

  // Deduplicate sensor stations across segments
  const sensorStations = Array.from(
    new Map(
      segments.flatMap((s) => [
        [s.sensorStart.id, s.sensorStart],
        [s.sensorEnd.id, s.sensorEnd],
      ])
    ).values()
  );

  const getStrokeColor = (status: PipelineSegment['status']) => {
    if (status === 'leak') return '#ef4444'; // Red – Detected leakage
    if (status === 'suspicious') return '#eab308'; // Yellow – Suspicious pipeline
    return '#22c55e'; // Green – Normal pipeline
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <section className="glass-panel rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="font-semibold text-white">Pipeline Health Legend:</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
            <span className="w-3 h-1.5 rounded-sm bg-emerald-500 inline-block" aria-hidden="true" />
            Green · Normal
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
            <span className="w-3 h-1.5 rounded-sm bg-amber-400 inline-block" aria-hidden="true" />
            Yellow · Suspicious
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-400 font-medium">
            <span className="w-3 h-1.5 rounded-sm bg-rose-500 inline-block" aria-hidden="true" />
            Red · Detected Leakage
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-slate-800">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                filterMode === 'all' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-300'
              }`}
            >
              All Lines
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('anomalies')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                filterMode === 'anomalies'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-300'
              }`}
            >
              Anomalies Only
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              aria-label="Zoom in map"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.15).toFixed(2)))}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              aria-label="Zoom out map"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              aria-label="Reset map zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Split Map + Inspector */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="glass-panel rounded-xl p-4 xl:col-span-2 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Interactive Municipal Distribution Topology
              </h2>
              <p className="text-xs text-slate-400">
                Click any pipeline line or sensor node to inspect telemetry &amp; TDOA leak pinpointing
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              Zoom {Math.round(zoom * 100)}%
            </span>
          </div>

          <div className="relative rounded-xl bg-[#040914] border border-slate-800/90 overflow-auto">
            <svg
              viewBox="0 0 1000 500"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              className="w-full min-h-[380px] transition-transform duration-200 select-none"
              role="img"
              aria-label="Interactive pipeline leakage localization map"
            >
              <defs>
                <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.06)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>

              <rect width="1000" height="500" fill="url(#gridPattern)" />

              {/* District Labels */}
              <text x="65" y="48" fill="#475569" fontSize="11" fontWeight="600">
                NORTH RESERVOIR ZONE
              </text>
              <text x="435" y="48" fill="#475569" fontSize="11" fontWeight="600">
                CIVIC CORE SECTOR
              </text>
              <text x="765" y="48" fill="#475569" fontSize="11" fontWeight="600">
                EAST RESIDENTIAL DMA
              </text>
              <text x="410" y="476" fill="#475569" fontSize="11" fontWeight="600">
                HARBOR &amp; SOUTH PORT CORRIDOR
              </text>

              {/* Pipeline Segments */}
              {segments.map((seg) => {
                const isSelected = seg.id === selected.id;
                const dimmed = filterMode === 'anomalies' && seg.status === 'normal';
                const pointsAttr = seg.path.map((p) => `${p.x},${p.y}`).join(' ');
                const stroke = getStrokeColor(seg.status);
                const midPoint = interpolateAlongPath(seg.path, 0.5);
                const leakPoint =
                  seg.estimatedLeakRatio !== null
                    ? interpolateAlongPath(seg.path, seg.estimatedLeakRatio)
                    : null;

                return (
                  <g
                    key={seg.id}
                    onClick={() => onSelectSegment(seg.id)}
                    className="cursor-pointer"
                    opacity={dimmed ? 0.22 : 1}
                  >
                    {/* Selection Halo */}
                    {isSelected && (
                      <polyline
                        points={pointsAttr}
                        fill="none"
                        stroke="#38bdf8"
                        strokeOpacity={0.35}
                        strokeWidth={16}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {/* Main Pipe Line */}
                    <polyline
                      points={pointsAttr}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isSelected ? 7 : 5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Segment Code Tag */}
                    <g transform={`translate(${midPoint.x}, ${midPoint.y - 16})`}>
                      <rect
                        x="-36"
                        y="-11"
                        width="72"
                        height="20"
                        rx="4"
                        fill="#081326"
                        stroke={isSelected ? '#38bdf8' : '#1e293b'}
                        strokeWidth="1"
                      />
                      <text
                        textAnchor="middle"
                        y="3"
                        fill="#e2e8f0"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {seg.code}
                      </text>
                    </g>

                    {/* Estimated Leak Pinpoint Marker */}
                    {leakPoint && (
                      <g transform={`translate(${leakPoint.x}, ${leakPoint.y})`}>
                        <circle
                          r={seg.status === 'leak' ? 22 : 16}
                          fill={seg.status === 'leak' ? 'rgba(239,68,68,0.22)' : 'rgba(234,179,8,0.22)'}
                          stroke={stroke}
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                        <circle r={6} fill={stroke} stroke="#ffffff" strokeWidth="2" />
                        <text
                          y="-26"
                          textAnchor="middle"
                          fill={seg.status === 'leak' ? '#fda4af' : '#fde68a'}
                          fontSize="10"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {seg.status === 'leak' ? 'EST. LEAK' : 'WATCH'} · {seg.leakProbability}%
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Sensor Stations */}
              {sensorStations.map((station) => (
                <g key={station.id} transform={`translate(${station.position.x}, ${station.position.y})`}>
                  <circle r="10" fill="#0b1a33" stroke="#22d3ee" strokeWidth="2.5" />
                  <circle r="3.5" fill="#22d3ee" />
                  <text
                    y="22"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {station.id}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Selected Segment Localization Inspector */}
        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-cyan-300">{selected.code}</div>
                <h3 className="text-lg font-bold text-white">{selected.name}</h3>
                <div className="text-xs text-slate-400 mt-0.5">{selected.sector}</div>
              </div>
              <SegmentStatusLabel status={selected.status} />
            </div>

            {/* Physical Specifications */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800/80 text-xs">
              <div>
                <span className="text-slate-400 block">Pipe Length</span>
                <span className="font-mono text-white tabular-nums">{selected.lengthKm} km</span>
              </div>
              <div>
                <span className="text-slate-400 block">Diameter &amp; Depth</span>
                <span className="font-mono text-white tabular-nums">
                  {selected.diameterMm} mm · {selected.depthMeters} m
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Material</span>
                <span className="text-slate-200">{selected.material}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Flanking Sensors</span>
                <span className="font-mono text-cyan-200">
                  {selected.sensorStart.id} ↔ {selected.sensorEnd.id}
                </span>
              </div>
            </div>

            {/* Live Readings */}
            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Live Sensor Readings</div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-[11px] font-sans text-slate-400 block">Acoustic</span>
                  <span className="text-white font-semibold">
                    {selected.acousticStrengthDb.toFixed(1)} dB
                  </span>
                  <span className="text-slate-400 block text-[11px]">
                    {selected.acousticFreqHz} Hz
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-[11px] font-sans text-slate-400 block">Pressure</span>
                  <span className="text-white font-semibold">
                    {selected.pressureEndPsi.toFixed(1)} PSI
                  </span>
                  <span className="text-slate-400 block text-[11px]">
                    Δ {(selected.pressureStartPsi - selected.pressureEndPsi).toFixed(1)} PSI
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-[11px] font-sans text-slate-400 block">Flow Loss</span>
                  <span className="text-white font-semibold">
                    {selected.flowLossLpm.toFixed(1)} L/min
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-[11px] font-sans text-slate-400 block">AI Probability</span>
                  <span className="text-cyan-300 font-semibold">
                    {selected.leakProbability}%
                  </span>
                  <div className="mt-0.5">
                    <SeverityLabel severity={selected.severity} />
                  </div>
                </div>
              </div>
            </div>

            {/* Localization Result */}
            <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Crosshair className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                <span>Estimated Leak Localization</span>
              </div>
              {selected.estimatedLeakMeters !== null ? (
                <p className="text-xs text-rose-200 leading-relaxed font-mono">
                  {selected.estimatedLeakMeters.toLocaleString()} m downstream of{' '}
                  {selected.sensorStart.label} (±{selected.confidenceRadiusMeters ?? 18} m acoustic
                  TDOA radius)
                </p>
              ) : (
                <p className="text-xs text-emerald-300/90">
                  No breach localized along this corridor.
                </p>
              )}
            </div>

            <div className="flex items-start gap-2 text-xs text-slate-300">
              <Wrench className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{selected.recommendation}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onInjectFault(selected.id, selected.injectedFaultIntensity > 0 ? 0 : 0.85)
            }
            className={`w-full py-2 px-4 rounded-lg text-xs font-semibold transition-colors ${
              selected.injectedFaultIntensity > 0
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40 hover:bg-rose-500/30'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
            }`}
          >
            {selected.injectedFaultIntensity > 0
              ? 'Clear Simulated Leak on Segment'
              : 'Inject Simulated Leak Here'}
          </button>
        </div>
      </section>
    </div>
  );
}
