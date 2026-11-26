import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { LeakSeverity, SegmentHealthStatus } from '../types/pipeline';

export function SegmentStatusLabel({ status }: { status: SegmentHealthStatus }) {
  if (status === 'leak') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 whitespace-nowrap">
        <OctagonAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Leak Detected</span>
      </span>
    );
  }
  if (status === 'suspicious') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Suspicious</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Normal</span>
    </span>
  );
}

export function SeverityLabel({ severity }: { severity: LeakSeverity | null }) {
  if (!severity) {
    return <span className="text-xs font-medium text-slate-400">Nominal</span>;
  }
  if (severity === 'High') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 whitespace-nowrap">
        <span aria-hidden="true">▲</span>
        <span>High Severity</span>
      </span>
    );
  }
  if (severity === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 whitespace-nowrap">
        <span aria-hidden="true">◆</span>
        <span>Medium Severity</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 whitespace-nowrap">
      <span aria-hidden="true">●</span>
      <span>Low Severity</span>
    </span>
  );
}
