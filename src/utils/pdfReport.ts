import { jsPDF } from 'jspdf';
import { PipelineAlert, PipelineSegment, TelemetryPoint } from '../types/pipeline';

export function exportPipelinePdfReport(params: {
  segments: PipelineSegment[];
  alerts: PipelineAlert[];
  telemetry: TelemetryPoint[];
  totalLengthKm: number;
  healthScore: number;
  estimatedWaterLossLpm: number;
}) {
  const { segments, alerts, totalLengthKm, healthScore, estimatedWaterLossLpm } = params;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 48;

  // Header band
  doc.setFillColor(6, 13, 26);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('AquaPulse Infrastructure Report', 40, 38);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Detect Early. Locate Precisely. Save Every Drop.', 40, 56);
  doc.text(`Generated: ${new Date().toLocaleString()} (Simulated Telemetry Prototype)`, 40, 72);

  y = 114;

  // Executive KPI Summary
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('1. Network Performance Summary', 40, y);
  y += 18;

  const detectedLeaks = segments.filter((s) => s.status === 'leak').length;
  const suspiciousCount = segments.filter((s) => s.status === 'suspicious').length;
  const dailyLossLiters = Math.round(estimatedWaterLossLpm * 60 * 24);

  const summaryLines = [
    `Monitored Pipeline Network: ${totalLengthKm.toFixed(1)} km across ${segments.length} instrumented segments`,
    `Overall Network Health Index: ${healthScore.toFixed(1)}%`,
    `Active Detected Leaks: ${detectedLeaks}   |   Suspicious Zones: ${suspiciousCount}`,
    `Estimated Water Loss Rate: ${estimatedWaterLossLpm.toFixed(1)} L/min (~${dailyLossLiters.toLocaleString()} L/day)`,
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  summaryLines.forEach((line) => {
    doc.text(line, 44, y);
    y += 16;
  });

  y += 12;

  // Segment Telemetry Table
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('2. Pipeline Segment Diagnostics', 40, y);
  y += 18;

  doc.setFillColor(241, 245, 249);
  doc.rect(40, y - 11, pageWidth - 80, 18, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Segment', 46, y);
  doc.text('Status', 165, y);
  doc.text('Acoustic', 225, y);
  doc.text('Pressure', 295, y);
  doc.text('Flow Loss', 360, y);
  doc.text('AI Prob.', 435, y);
  doc.text('Severity', 495, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  segments.forEach((seg) => {
    doc.setTextColor(30, 41, 59);
    doc.text(`${seg.code} (${seg.lengthKm}km)`, 46, y);
    doc.text(seg.status.toUpperCase(), 165, y);
    doc.text(`${seg.acousticStrengthDb} dB`, 225, y);
    doc.text(`${seg.pressureEndPsi} PSI`, 295, y);
    doc.text(`${seg.flowLossLpm} L/m`, 360, y);
    doc.text(`${seg.leakProbability}%`, 435, y);
    doc.text(seg.severity ?? 'Nominal', 495, y);
    y += 16;
  });

  y += 16;

  // Active & Recent Alerts
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('3. Alerts & Localization Log', 40, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  if (alerts.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('No leakage alerts recorded during the current monitoring session.', 44, y);
    y += 18;
  } else {
    alerts.slice(0, 8).forEach((alert) => {
      if (y > 750) {
        doc.addPage();
        y = 48;
      }
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(
        `[${alert.severity.toUpperCase()}] ${alert.segmentCode} · ${alert.status} · ${alert.timestamp}`,
        44,
        y
      );
      y += 13;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(`Estimated Location: ${alert.estimatedLocation}`, 52, y);
      y += 13;
      const wrapped = doc.splitTextToSize(`Action: ${alert.suggestedAction}`, pageWidth - 100);
      doc.text(wrapped, 52, y);
      y += wrapped.length * 12 + 8;
    });
  }

  // Disclaimer footer
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Note: Data shown is produced by AquaPulse simulated sensor models and a prototype multi-sensor anomaly detection algorithm.',
    40,
    810
  );

  doc.save(`AquaPulse_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportTelemetryCsv(telemetry: TelemetryPoint[], segments: PipelineSegment[]) {
  const headers = [
    'Timestamp',
    'Avg Pressure (PSI)',
    'Min Pressure (PSI)',
    'Total Inlet Flow (L/min)',
    'Total Outlet Flow (L/min)',
    'Estimated Loss (L/min)',
    'Peak Acoustic (dB)',
    'Avg Acoustic Freq (Hz)',
    'Max Leak Probability (%)',
    'Health Score (%)',
  ];

  const rows = telemetry.map((t) => [
    t.timestamp,
    t.avgPressurePsi,
    t.minPressurePsi,
    t.totalFlowInletLpm,
    t.totalFlowOutletLpm,
    t.estimatedLossLpm,
    t.peakAcousticDb,
    t.avgFrequencyHz,
    t.maxLeakProbability,
    t.healthScore,
  ]);

  const segSummary = [
    [],
    ['Segment Code', 'Name', 'Status', 'Acoustic (dB)', 'Pressure (PSI)', 'Flow Loss (L/min)', 'Leak Prob (%)'],
    ...segments.map((s) => [
      s.code,
      s.name,
      s.status,
      s.acousticStrengthDb,
      s.pressureEndPsi,
      s.flowLossLpm,
      s.leakProbability,
    ]),
  ];

  const csvContent = [headers, ...rows, ...segSummary]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `AquaPulse_Telemetry_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
