import { useEffect, useMemo, useRef, useState } from 'react';
import { AudioWaveform, Radio, Volume2, Waves } from 'lucide-react';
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
import {
  generateAcousticSpectrum,
  NORMAL_ACOUSTIC_DB_MAX,
  NORMAL_VIBRATION_MAX,
} from '../engine/simulationEngine';
import { PipelineSegment } from '../types/pipeline';
import { SegmentStatusLabel } from './StatusIndicator';

interface AcousticModuleProps {
  segments: PipelineSegment[];
  selectedSegmentId: string;
  onSelectSegment: (id: string) => void;
  isLive: boolean;
}

export function AcousticModule({
  segments,
  selectedSegmentId,
  onSelectSegment,
  isLive,
}: AcousticModuleProps) {
  const segment = segments.find((s) => s.id === selectedSegmentId) ?? segments[0];
  const [waveTick, setWaveTick] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isLive) return;
    let last = performance.now();
    const animate = (now: number) => {
      if (now - last >= 55) {
        setWaveTick((t) => t + 1);
        last = now;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isLive]);

  const spectrumData = useMemo(() => generateAcousticSpectrum(segment), [segment]);

  // Build SVG oscilloscope path for simulated acoustic wave
  const waveformPath = useMemo(() => {
    const width = 640;
    const height = 140;
    const mid = height / 2;
    const intensity = Math.max(0.15, (segment.acousticStrengthDb - 26) / 60);
    const freqFactor = segment.acousticFreqHz / 260;
    const pts: string[] = [];

    for (let x = 0; x <= width; x += 6) {
      const t = (x / width) * Math.PI * 4 * freqFactor + waveTick * 0.35;
      const carrier = Math.sin(t) * (24 * intensity);
      const cavitation =
        segment.acousticStrengthDb > NORMAL_ACOUSTIC_DB_MAX
          ? Math.sin(t * 3.7 + waveTick * 0.9) * (16 * intensity)
          : Math.sin(t * 1.5) * 3;
      const y = mid + carrier + cavitation;
      pts.push(`${x === 0 ? 'M' : 'L'}${x},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [segment.acousticStrengthDb, segment.acousticFreqHz, waveTick]);

  const isAcousticAbnormal = segment.acousticStrengthDb > NORMAL_ACOUSTIC_DB_MAX;
  const isVibrationAbnormal = segment.vibrationRms > NORMAL_VIBRATION_MAX;

  return (
    <div className="space-y-6">
      {/* Segment Selector Bar */}
      <section className="glass-panel rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Hydrophone Acoustic Node Selection
          </h2>
          <p className="text-xs text-slate-400">
            Simulated acoustic emission &amp; pipe-wall accelerometer telemetry
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {segments.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSegment(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                s.id === segment.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'bg-slate-900/80 text-slate-300 border border-slate-800 hover:text-white'
              }`}
            >
              {s.code}
            </button>
          ))}
        </div>
      </section>

      {/* Acoustic Telemetry KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Acoustic Signal Strength</span>
            <Volume2 className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                isAcousticAbnormal ? 'text-rose-400' : 'text-white'
              }`}
            >
              {segment.acousticStrengthDb.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">dB</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Threshold: {NORMAL_ACOUSTIC_DB_MAX} dB ·{' '}
            {isAcousticAbnormal ? 'Leak hiss detected' : 'Ambient nominal'}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Dominant Frequency</span>
            <AudioWaveform className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                segment.acousticFreqHz > 750 ? 'text-amber-300' : 'text-white'
              }`}
            >
              {segment.acousticFreqHz}
            </span>
            <span className="text-xs font-mono text-slate-400">Hz</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            {segment.acousticFreqHz > 750
              ? 'High-freq orifice turbulence band'
              : 'Normal laminar flow band (<600 Hz)'}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pipe-Wall Vibration</span>
            <Waves className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                isVibrationAbnormal ? 'text-amber-300' : 'text-white'
              }`}
            >
              {segment.vibrationRms.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-400">mm/s RMS</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            {isVibrationAbnormal ? 'Unusual cavitation harmonics' : 'Structural resonance stable'}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Acoustic Leak Probability</span>
            <Radio className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                segment.leakProbability >= 65
                  ? 'text-rose-400'
                  : segment.leakProbability >= 40
                  ? 'text-amber-300'
                  : 'text-emerald-400'
              }`}
            >
              {segment.leakProbability}%
            </span>
            <SegmentStatusLabel status={segment.status} />
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Sensors: {segment.sensorStart.id} ↔ {segment.sensorEnd.id}
          </div>
        </div>
      </section>

      {/* Live Oscilloscope + FFT Frequency Spectrum */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                Live Acoustic Sound-Wave Signal
              </h3>
              <p className="text-xs text-slate-400">
                Real-time simulated time-domain hydrophone waveform for {segment.code}
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-300 tabular-nums">
              {segment.sensorStart.label}
            </span>
          </div>

          <div className="rounded-lg bg-[#040914] border border-slate-800/90 p-3 overflow-hidden">
            <svg
              viewBox="0 0 640 140"
              className="w-full h-44"
              role="img"
              aria-label={`Live acoustic waveform for ${segment.name}`}
            >
              {/* Grid lines */}
              <line x1="0" y1="70" x2="640" y2="70" stroke="rgba(148,163,184,0.18)" strokeDasharray="4 4" />
              <line x1="0" y1="35" x2="640" y2="35" stroke="rgba(148,163,184,0.08)" />
              <line x1="0" y1="105" x2="640" y2="105" stroke="rgba(148,163,184,0.08)" />
              <path
                d={waveformPath}
                fill="none"
                stroke={
                  segment.status === 'leak'
                    ? '#f43f5e'
                    : segment.status === 'suspicious'
                    ? '#fbbf24'
                    : '#22d3ee'
                }
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="mt-4 text-xs text-slate-300 leading-relaxed">
            {isAcousticAbnormal ? (
              <span className="text-rose-300">
                Abnormal ultrasonic hiss signature detected centered near{' '}
                <span className="font-mono">{segment.acousticFreqHz} Hz</span>. High-frequency
                turbulence indicates pressurized water escaping through a structural breach.
              </span>
            ) : (
              <span className="text-slate-400">
                Acoustic floor remains quiet and low-frequency. Steady background hum matches
                baseline municipal flow velocity without cavitation spikes.
              </span>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                Frequency Spectrum Analysis (FFT)
              </h3>
              <p className="text-xs text-slate-400">
                Energy distribution across 150 Hz – 2.3 kHz bands (abnormal leakage band &ge; 800 Hz)
              </p>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spectrumData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="freqHz" stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${v}`} />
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
                  y={NORMAL_ACOUSTIC_DB_MAX}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{ value: '48 dB Limit', fill: '#fbbf24', fontSize: 10, position: 'right' }}
                />
                <Bar dataKey="amplitudeDb" name="Signal (dB)" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {spectrumData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.isAnomalyBand
                          ? '#f43f5e'
                          : entry.amplitudeDb > NORMAL_ACOUSTIC_DB_MAX
                          ? '#fbbf24'
                          : '#06b6d4'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Fleet Acoustic Comparison */}
      <section className="glass-panel rounded-xl p-5">
        <h3 className="text-base font-semibold text-white mb-3">
          All Sensor Stations Acoustic Matrix
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {segments.map((s) => (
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
              <div className="mt-2 flex items-center justify-between text-xs font-mono tabular-nums text-slate-300">
                <span>{s.acousticStrengthDb.toFixed(1)} dB</span>
                <span>{s.acousticFreqHz} Hz</span>
                <span>{s.vibrationRms.toFixed(2)} mm/s</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
