import { useState } from 'react';
import { BellRing, Check, CheckCheck, MapPin, Trash2, Wrench } from 'lucide-react';
import { AlertStatus, LeakSeverity, PipelineAlert } from '../types/pipeline';
import { SeverityLabel } from './StatusIndicator';

interface AlertsModuleProps {
  alerts: PipelineAlert[];
  onUpdateAlertStatus: (alertId: string, status: AlertStatus) => void;
  onClearResolved: () => void;
  onLocateSegment: (segmentId: string) => void;
}

export function AlertsModule({
  alerts,
  onUpdateAlertStatus,
  onClearResolved,
  onLocateSegment,
}: AlertsModuleProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | AlertStatus>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | LeakSeverity>('All');

  const filtered = alerts.filter((a) => {
    if (statusFilter !== 'All' && a.status !== statusFilter) return false;
    if (severityFilter !== 'All' && a.severity !== severityFilter) return false;
    return true;
  });

  const activeCount = alerts.filter((a) => a.status === 'Active').length;
  const ackCount = alerts.filter((a) => a.status === 'Acknowledged').length;
  const resolvedCount = alerts.filter((a) => a.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Summary & Filters */}
      <section className="glass-panel rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">
            Leakage Alerts &amp; Maintenance Dispatch Queue
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
            {activeCount} active · {ackCount} acknowledged · {resolvedCount} resolved
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-slate-800">
            {(['All', 'Active', 'Acknowledged', 'Resolved'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-slate-800">
            {(['All', 'High', 'Medium', 'Low'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  severityFilter === sev
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {resolvedCount > 0 && (
            <button
              type="button"
              onClick={onClearResolved}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Resolved</span>
            </button>
          )}
        </div>
      </section>

      {/* Alert List */}
      {filtered.length === 0 ? (
        <section className="glass-panel rounded-xl p-10 text-center space-y-2">
          <BellRing className="w-8 h-8 text-cyan-400 mx-auto" aria-hidden="true" />
          <h3 className="text-base font-semibold text-white">No Matching Alerts</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            All monitored segments matching your current filters are operating within thresholds.
            Switch scenarios or inject a simulated leak to test alert dispatch.
          </p>
        </section>
      ) : (
        <section className="space-y-3">
          {filtered.map((alert) => (
            <article key={alert.id} className="glass-panel rounded-xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-bold text-white">
                      {alert.segmentCode} · {alert.segmentName}
                    </span>
                    <SeverityLabel severity={alert.severity} />
                    <span
                      className={`text-xs font-medium ${
                        alert.status === 'Active'
                          ? 'text-rose-300'
                          : alert.status === 'Acknowledged'
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                      }`}
                    >
                      · {alert.status}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
                    Detected: {alert.timestamp} · Alert ID: {alert.id} · Probability:{' '}
                    {alert.probability}%
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLocateSegment(alert.segmentId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-cyan-200 transition-colors whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Locate</span>
                  </button>

                  {alert.status === 'Active' && (
                    <button
                      type="button"
                      onClick={() => onUpdateAlertStatus(alert.id, 'Acknowledged')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-xs font-medium text-amber-200 transition-colors whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Acknowledge</span>
                    </button>
                  )}

                  {alert.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => onUpdateAlertStatus(alert.id, 'Resolved')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-xs font-medium text-emerald-200 transition-colors whitespace-nowrap"
                    >
                      <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Location & Telemetry Snapshot */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-800/80 text-xs">
                <div>
                  <span className="text-slate-400 block">Estimated Leakage Location</span>
                  <span className="font-mono text-white mt-0.5 block">
                    {alert.estimatedLocation}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Acoustic Snapshot</span>
                  <span className="font-mono tabular-nums text-slate-200 mt-0.5 block">
                    {alert.readings.acousticDb.toFixed(1)} dB @ {alert.readings.acousticHz} Hz
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Pressure Reading</span>
                  <span className="font-mono tabular-nums text-slate-200 mt-0.5 block">
                    {alert.readings.pressurePsi.toFixed(1)} PSI
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Flow Loss Differential</span>
                  <span className="font-mono tabular-nums text-rose-300 mt-0.5 block">
                    {alert.readings.flowLossLpm.toFixed(1)} L/min
                  </span>
                </div>
              </div>

              {/* Maintenance Action */}
              <div className="flex items-start gap-2 text-xs text-cyan-100/90 pt-2 border-t border-slate-800/60">
                <Wrench className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">Suggested Action:</strong>{' '}
                  {alert.suggestedAction}
                </span>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
