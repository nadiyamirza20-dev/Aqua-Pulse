import { Download, FileSpreadsheet, FileText } from 'lucide-react';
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
import { HISTORICAL_TRENDS } from '../engine/simulationEngine';
import { PipelineAlert, PipelineSegment, TelemetryPoint } from '../types/pipeline';
import { exportPipelinePdfReport, exportTelemetryCsv } from '../utils/pdfReport';

interface ReportsModuleProps {
  segments: PipelineSegment[];
  alerts: PipelineAlert[];
  telemetry: TelemetryPoint[];
}

export function ReportsModule({ segments, alerts, telemetry }: ReportsModuleProps) {
  const totalLengthKm = segments.reduce((sum, s) => sum + s.lengthKm, 0);
  const detectedLeaks = segments.filter((s) => s.status === 'leak').length;
  const latest = telemetry[telemetry.length - 1];
  const estimatedWaterLossLpm = latest?.estimatedLossLpm ?? 0;
  const healthScore = latest?.healthScore ?? 100;
  const totalSessionAlerts = alerts.length;

  const handleDownloadPdf = () => {
    exportPipelinePdfReport({
      segments,
      alerts,
      telemetry,
      totalLengthKm,
      healthScore,
      estimatedWaterLossLpm,
    });
  };

  const handleDownloadCsv = () => {
    exportTelemetryCsv(telemetry, segments);
  };

  return (
    <div className="space-y-6">
      {/* Export Action Header */}
      <section className="glass-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">
            Engineering Analytics &amp; Exportable Reports
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Download a formatted PDF infrastructure audit or raw CSV telemetry snapshot
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </section>

      {/* Report Summary Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Total Leaks Detected</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-white">
            {detectedLeaks} active · {totalSessionAlerts} logged
          </div>
        </div>
        <div className="glass-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Estimated Water Loss</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-cyan-300">
            {estimatedWaterLossLpm.toFixed(1)} L/min
          </div>
        </div>
        <div className="glass-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Pipeline Performance</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {healthScore.toFixed(1)}%
          </div>
        </div>
        <div className="glass-panel rounded-xl p-5">
          <div className="text-xs text-slate-400">Monitored Corridor</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-white">
            {totalLengthKm.toFixed(1)} km
          </div>
        </div>
      </section>

      {/* Leakage Trends & Pipeline Performance Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <h3 className="text-base font-semibold text-white">
              7-Day Leakage &amp; Water Loss Trend
            </h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Simulated weekly water volume lost (m³) vs detected leak incidents
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HISTORICAL_TRENDS} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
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
                <Bar dataKey="waterLossM3" name="Water Loss (m³)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="leaksDetected" name="Leaks Detected" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <h3 className="text-base font-semibold text-white mb-1">
            Weekly Pipeline Health Index (%)
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Composite hydraulic &amp; acoustic integrity performance over 7 days
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={HISTORICAL_TRENDS} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[80, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    border: '1px solid rgba(56,189,248,0.28)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="avgHealthPct"
                  name="Health Score (%)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Historical Sensor Readings Log */}
      <section className="glass-panel rounded-xl p-5">
        <h3 className="text-base font-semibold text-white mb-1">
          Recent Telemetry History Log
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Latest simulated multi-sensor network snapshots retained in session memory
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                <th className="py-2 pr-4">Time</th>
                <th className="py-2 px-3 text-right">Avg Pressure</th>
                <th className="py-2 px-3 text-right">Inlet Flow</th>
                <th className="py-2 px-3 text-right">Outlet Flow</th>
                <th className="py-2 px-3 text-right">Est. Loss</th>
                <th className="py-2 px-3 text-right">Peak Acoustic</th>
                <th className="py-2 pl-3 text-right">Health Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs font-mono tabular-nums">
              {[...telemetry].reverse().slice(0, 10).map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30">
                  <td className="py-2.5 pr-4 text-slate-300">{row.timeShort}</td>
                  <td className="py-2.5 px-3 text-right text-slate-200">
                    {row.avgPressurePsi.toFixed(1)} PSI
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-200">
                    {row.totalFlowInletLpm.toFixed(0)} L/m
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-200">
                    {row.totalFlowOutletLpm.toFixed(0)} L/m
                  </td>
                  <td className="py-2.5 px-3 text-right text-amber-300">
                    {row.estimatedLossLpm.toFixed(1)} L/m
                  </td>
                  <td className="py-2.5 px-3 text-right text-cyan-300">
                    {row.peakAcousticDb.toFixed(1)} dB
                  </td>
                  <td className="py-2.5 pl-3 text-right text-emerald-400">
                    {row.healthScore.toFixed(1)}%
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
