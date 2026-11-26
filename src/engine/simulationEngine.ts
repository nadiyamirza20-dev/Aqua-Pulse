import {
  DetectionWeights,
  FrequencyBin,
  HistoricalTrendPoint,
  LeakSeverity,
  PipelineAlert,
  PipelineSegment,
  SegmentHealthStatus,
  SimulationPresetId,
  TelemetryPoint,
} from '../types/pipeline';

export const NORMAL_PRESSURE_THRESHOLD_PSI = 50.0;
export const NORMAL_ACOUSTIC_DB_MAX = 48.0;
export const NORMAL_VIBRATION_MAX = 1.15;
export const FLOW_TOLERANCE_LPM = 14.0;

export const SIMULATION_PRESETS: {
  id: SimulationPresetId;
  label: string;
  summary: string;
}[] = [
  {
    id: 'trunk-surge-a2',
    label: 'Joint Fracture (Sector A-2)',
    summary: 'Simulates an active underground gasket failure on Main Trunk A-2 with acoustic spike and pressure drop.',
  },
  {
    id: 'micro-leak-b4',
    label: 'Pinhole Micro-Leak (Sector B-4)',
    summary: 'Simulates an early-stage hairline crack in Sector B-4 generating high-frequency cavitation noise.',
  },
  {
    id: 'dual-anomaly',
    label: 'Dual-Zone Stress Test',
    summary: 'Simulates simultaneous hydraulic transient in Sector A-2 and suspicious vibration in Sector C-1.',
  },
  {
    id: 'normal',
    label: 'Nominal Baseline',
    summary: 'All distribution mains operating within calibrated pressure, acoustic, and mass-balance tolerances.',
  },
];

export const INITIAL_SEGMENTS: Omit<
  PipelineSegment,
  | 'acousticFreqHz'
  | 'acousticStrengthDb'
  | 'vibrationRms'
  | 'pressureStartPsi'
  | 'pressureEndPsi'
  | 'pressureDropRatePsiMin'
  | 'flowInletLpm'
  | 'flowOutletLpm'
  | 'flowLossLpm'
  | 'leakProbability'
  | 'status'
  | 'severity'
  | 'estimatedLeakRatio'
  | 'estimatedLeakMeters'
  | 'confidenceRadiusMeters'
  | 'abnormalPatterns'
  | 'recommendation'
  | 'injectedFaultIntensity'
>[] = [
  {
    id: 'seg-a1',
    code: 'MAIN-A1',
    name: 'North Reservoir Feeder',
    sector: 'Sector A-1 · North Intake',
    lengthKm: 9.4,
    diameterMm: 600,
    material: 'Ductile Iron (Cement Lined)',
    installYear: 2018,
    depthMeters: 2.4,
    baselinePressurePsi: 66.5,
    baselineFlowLpm: 2450,
    path: [
      { x: 90, y: 110 },
      { x: 260, y: 110 },
      { x: 350, y: 175 },
    ],
    sensorStart: { id: 'SN-101', label: 'Intake Valve S1', position: { x: 90, y: 110 } },
    sensorEnd: { id: 'SN-102', label: 'Junction North J2', position: { x: 350, y: 175 } },
  },
  {
    id: 'seg-a2',
    code: 'TRUNK-A2',
    name: 'Central Arterial Trunk',
    sector: 'Sector A-2 · Civic Core',
    lengthKm: 8.2,
    diameterMm: 450,
    material: 'Welded Carbon Steel',
    installYear: 2012,
    depthMeters: 2.8,
    baselinePressurePsi: 62.0,
    baselineFlowLpm: 1840,
    path: [
      { x: 350, y: 175 },
      { x: 520, y: 175 },
      { x: 645, y: 245 },
    ],
    sensorStart: { id: 'SN-102', label: 'Junction North J2', position: { x: 350, y: 175 } },
    sensorEnd: { id: 'SN-103', label: 'Civic Manifold M3', position: { x: 645, y: 245 } },
  },
  {
    id: 'seg-b4',
    code: 'DIST-B4',
    name: 'East Residential Sub-Main',
    sector: 'Sector B-4 · East District',
    lengthKm: 7.6,
    diameterMm: 300,
    material: 'HDPE SDR-11',
    installYear: 2020,
    depthMeters: 1.9,
    baselinePressurePsi: 58.5,
    baselineFlowLpm: 920,
    path: [
      { x: 645, y: 245 },
      { x: 810, y: 200 },
      { x: 910, y: 295 },
    ],
    sensorStart: { id: 'SN-103', label: 'Civic Manifold M3', position: { x: 645, y: 245 } },
    sensorEnd: { id: 'SN-104', label: 'East Booster E4', position: { x: 910, y: 295 } },
  },
  {
    id: 'seg-c1',
    code: 'IND-C1',
    name: 'Harbor Industrial Corridor',
    sector: 'Sector C-1 · South Port',
    lengthKm: 10.1,
    diameterMm: 500,
    material: 'Pre-stressed Concrete Cylinder',
    installYear: 2014,
    depthMeters: 3.1,
    baselinePressurePsi: 60.5,
    baselineFlowLpm: 1620,
    path: [
      { x: 350, y: 175 },
      { x: 300, y: 315 },
      { x: 470, y: 420 },
    ],
    sensorStart: { id: 'SN-102', label: 'Junction North J2', position: { x: 350, y: 175 } },
    sensorEnd: { id: 'SN-105', label: 'Harbor Pump P5', position: { x: 470, y: 420 } },
  },
  {
    id: 'seg-d2',
    code: 'WEST-D2',
    name: 'University Tech Loop',
    sector: 'Sector D-2 · West Campus',
    lengthKm: 6.5,
    diameterMm: 250,
    material: 'PVC-O Class 500',
    installYear: 2021,
    depthMeters: 1.7,
    baselinePressurePsi: 57.0,
    baselineFlowLpm: 760,
    path: [
      { x: 90, y: 110 },
      { x: 120, y: 295 },
      { x: 300, y: 315 },
    ],
    sensorStart: { id: 'SN-101', label: 'Intake Valve S1', position: { x: 90, y: 110 } },
    sensorEnd: { id: 'SN-106', label: 'Campus Node W6', position: { x: 300, y: 315 } },
  },
  {
    id: 'seg-e3',
    code: 'SOUTH-E3',
    name: 'Metro Cross-Connect',
    sector: 'Sector E-3 · South Ring',
    lengthKm: 6.8,
    diameterMm: 350,
    material: 'Ductile Iron',
    installYear: 2017,
    depthMeters: 2.2,
    baselinePressurePsi: 59.0,
    baselineFlowLpm: 1180,
    path: [
      { x: 470, y: 420 },
      { x: 700, y: 410 },
      { x: 910, y: 295 },
    ],
    sensorStart: { id: 'SN-105', label: 'Harbor Pump P5', position: { x: 470, y: 420 } },
    sensorEnd: { id: 'SN-104', label: 'East Booster E4', position: { x: 910, y: 295 } },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Prototype Multi-Sensor Anomaly Detection Algorithm
 * Combines Acoustic spectral energy, Hydraulic pressure deficit, and Mass-Balance Flow differential.
 */
export function evaluateSegmentAnomaly(
  params: {
    acousticFreqHz: number;
    acousticStrengthDb: number;
    vibrationRms: number;
    pressureEndPsi: number;
    baselinePressurePsi: number;
    pressureDropRatePsiMin: number;
    flowInletLpm: number;
    flowOutletLpm: number;
    lengthKm: number;
    sensorStartLabel: string;
    sensorEndLabel: string;
    faultRatioHint: number | null;
  },
  weights: DetectionWeights
): {
  leakProbability: number;
  status: SegmentHealthStatus;
  severity: LeakSeverity | null;
  estimatedLeakRatio: number | null;
  estimatedLeakMeters: number | null;
  confidenceRadiusMeters: number | null;
  abnormalPatterns: string[];
  recommendation: string;
} {
  const {
    acousticFreqHz,
    acousticStrengthDb,
    vibrationRms,
    pressureEndPsi,
    baselinePressurePsi,
    pressureDropRatePsiMin,
    flowInletLpm,
    flowOutletLpm,
    lengthKm,
    faultRatioHint,
  } = params;

  const patterns: string[] = [];

  // 1. Acoustic Spectral Anomaly Score (0..1)
  const dbExcess = Math.max(0, acousticStrengthDb - NORMAL_ACOUSTIC_DB_MAX);
  const freqBandScore = acousticFreqHz >= 750 ? clamp((acousticFreqHz - 650) / 1450, 0, 1) : 0.08;
  const vibExcess = Math.max(0, vibrationRms - NORMAL_VIBRATION_MAX);
  const acousticScore = clamp(
    (dbExcess / 36) * 0.55 + freqBandScore * 0.25 + (vibExcess / 3.2) * 0.2,
    0,
    1
  );

  if (acousticStrengthDb > 55) {
    patterns.push(`Elevated acoustic emission (${round1(acousticStrengthDb)} dB @ ${Math.round(acousticFreqHz)} Hz)`);
  }
  if (vibrationRms > 1.6) {
    patterns.push(`Pipe-wall cavitation vibration (${round2(vibrationRms)} mm/s RMS)`);
  }

  // 2. Pressure Drop Anomaly Score (0..1)
  const pressureDeficitPsi = Math.max(0, baselinePressurePsi - pressureEndPsi);
  const thresholdBreach = pressureEndPsi < NORMAL_PRESSURE_THRESHOLD_PSI ? 0.25 : 0;
  const transientScore = clamp(pressureDropRatePsiMin / 3.5, 0, 1);
  const pressureScore = clamp(
    (pressureDeficitPsi / 18.0) * 0.6 + transientScore * 0.3 + thresholdBreach,
    0,
    1
  );

  if (pressureEndPsi < NORMAL_PRESSURE_THRESHOLD_PSI) {
    patterns.push(`Hydraulic pressure below 50 PSI threshold (${round1(pressureEndPsi)} PSI)`);
  } else if (pressureDeficitPsi > 5.0) {
    patterns.push(`Sustained pressure gradient deficit (-${round1(pressureDeficitPsi)} PSI vs baseline)`);
  }

  // 3. Flow-Rate Differential Anomaly Score (0..1)
  const flowDiff = Math.max(0, flowInletLpm - flowOutletLpm);
  const lossRatio = flowInletLpm > 0 ? flowDiff / flowInletLpm : 0;
  const flowScore =
    flowDiff > FLOW_TOLERANCE_LPM
      ? clamp((flowDiff - FLOW_TOLERANCE_LPM) / 120 * 0.65 + lossRatio * 2.4, 0, 1)
      : clamp(flowDiff / FLOW_TOLERANCE_LPM * 0.12, 0, 0.15);

  if (flowDiff > FLOW_TOLERANCE_LPM) {
    patterns.push(`Unaccounted inlet/outlet mass-balance loss (${round1(flowDiff)} L/min)`);
  }

  // Weighted fusion
  const totalWeight = Math.max(
    0.01,
    weights.acousticWeight + weights.pressureWeight + weights.flowWeight
  );
  const fused =
    (acousticScore * weights.acousticWeight +
      pressureScore * weights.pressureWeight +
      flowScore * weights.flowWeight) /
    totalWeight;

  // Logistic calibration into 0..100 probability
  const probability = clamp(Math.round(fused * 106), 2, 99);

  let status: SegmentHealthStatus = 'normal';
  let severity: LeakSeverity | null = null;

  if (probability >= weights.alertThresholdPercent) {
    status = 'leak';
    if (probability >= 78 || flowDiff >= 95) {
      severity = 'High';
    } else if (probability >= 56) {
      severity = 'Medium';
    } else {
      severity = 'Low';
    }
  } else if (probability >= Math.max(32, weights.alertThresholdPercent - 18)) {
    status = 'suspicious';
    severity = 'Low';
  }

  const estimatedLeakRatio = status === 'normal' ? null : faultRatioHint ?? 0.54;
  const estimatedLeakMeters =
    estimatedLeakRatio !== null ? Math.round(lengthKm * 1000 * estimatedLeakRatio) : null;
  const confidenceRadiusMeters =
    status === 'leak'
      ? severity === 'High'
        ? 14
        : 22
      : status === 'suspicious'
      ? 38
      : null;

  let recommendation = 'Continue scheduled automated telemetry sweep; no field dispatch required.';
  if (status === 'leak' && severity === 'High') {
    recommendation =
      'Dispatch emergency isolation crew immediately. Throttle upstream sector valve by 30% and perform ground-penetrating acoustic pinpointing.';
  } else if (status === 'leak' && severity === 'Medium') {
    recommendation =
      'Schedule priority field inspection within 4 hours. Cross-correlate flanking hydrophones to verify exact excavation mark.';
  } else if (status === 'leak' && severity === 'Low') {
    recommendation =
      'Flag for next-shift ultrasonic verification and inspect flange couplings near estimated chainage marker.';
  } else if (status === 'suspicious') {
    recommendation =
      'Increase acoustic sampling cadence to 10 Hz and monitor overnight minimum-night-flow (MNF) differential.';
  }

  return {
    leakProbability: probability,
    status,
    severity,
    estimatedLeakRatio,
    estimatedLeakMeters,
    confidenceRadiusMeters,
    abnormalPatterns: patterns,
    recommendation,
  };
}

export function getPresetFaults(preset: SimulationPresetId): Record<string, { intensity: number; ratio: number }> {
  switch (preset) {
    case 'trunk-surge-a2':
      return {
        'seg-a2': { intensity: 0.88, ratio: 0.62 },
        'seg-b4': { intensity: 0.34, ratio: 0.41 },
      };
    case 'micro-leak-b4':
      return {
        'seg-b4': { intensity: 0.64, ratio: 0.48 },
      };
    case 'dual-anomaly':
      return {
        'seg-a2': { intensity: 0.82, ratio: 0.58 },
        'seg-c1': { intensity: 0.47, ratio: 0.35 },
      };
    case 'normal':
    default:
      return {};
  }
}

export function stepSimulationSegments(
  previous: PipelineSegment[] | null,
  preset: SimulationPresetId,
  tickCount: number,
  weights: DetectionWeights,
  manualInjections: Record<string, number>
): PipelineSegment[] {
  const presetFaults = getPresetFaults(preset);

  return INITIAL_SEGMENTS.map((base, index) => {
    const prev = previous?.find((s) => s.id === base.id);
    const manualIntensity = manualInjections[base.id] ?? 0;
    const presetFault = presetFaults[base.id];
    const effectiveIntensity = Math.max(manualIntensity, presetFault?.intensity ?? 0);
    const faultRatio = presetFault?.ratio ?? 0.52;

    // Deterministic smooth micro-oscillations + subtle stochastic jitter
    const phase = tickCount * 0.45 + index * 1.3;
    const wave = Math.sin(phase) * 0.5 + Math.cos(phase * 0.7) * 0.5;
    const jitter = (Math.random() - 0.5) * 1.4;

    // Acoustic readings
    const baseAcousticDb = 34 + Math.abs(wave) * 5.2 + jitter;
    const acousticStrengthDb = round1(
      clamp(baseAcousticDb + effectiveIntensity * 44.5, 28, 94)
    );
    const baseFreqHz = 280 + Math.abs(wave) * 90 + Math.random() * 45;
    const acousticFreqHz = Math.round(
      clamp(baseFreqHz + effectiveIntensity * 1480 + (effectiveIntensity > 0 ? Math.sin(phase * 2) * 110 : 0), 180, 2450)
    );
    const vibrationRms = round2(
      clamp(0.55 + Math.abs(wave) * 0.25 + effectiveIntensity * 3.15 + (Math.random() - 0.5) * 0.12, 0.2, 5.5)
    );

    // Pressure readings (PSI)
    const pressureStartPsi = round1(
      clamp(base.baselinePressurePsi + wave * 0.8 - effectiveIntensity * 4.2, 34, 74)
    );
    const pressureDrop = 1.1 + effectiveIntensity * 17.5 + Math.abs(jitter) * 0.4;
    const pressureEndPsi = round1(clamp(pressureStartPsi - pressureDrop, 26, 72));
    const prevEndPsi = prev?.pressureEndPsi ?? pressureEndPsi;
    const pressureDropRatePsiMin = round2(
      Math.max(0, (prevEndPsi - pressureEndPsi) * 2.2 + effectiveIntensity * 1.85)
    );

    // Flow readings (L/min)
    const demandMultiplier = 1 + Math.sin(tickCount * 0.18 + index) * 0.03;
    const flowInletLpm = round1(base.baselineFlowLpm * demandMultiplier + jitter * 4);
    const normalMeterVariance = 3.2 + Math.abs(wave) * 3.8;
    const leakLossLpm = effectiveIntensity > 0 ? effectiveIntensity * 165 + Math.sin(phase) * 4.5 : 0;
    const flowLossLpm = round1(Math.max(0, normalMeterVariance + leakLossLpm));
    const flowOutletLpm = round1(Math.max(0, flowInletLpm - flowLossLpm));

    const evaluation = evaluateSegmentAnomaly(
      {
        acousticFreqHz,
        acousticStrengthDb,
        vibrationRms,
        pressureEndPsi,
        baselinePressurePsi: base.baselinePressurePsi,
        pressureDropRatePsiMin,
        flowInletLpm,
        flowOutletLpm,
        lengthKm: base.lengthKm,
        sensorStartLabel: base.sensorStart.label,
        sensorEndLabel: base.sensorEnd.label,
        faultRatioHint: effectiveIntensity > 0.15 ? faultRatio : null,
      },
      weights
    );

    return {
      ...base,
      acousticFreqHz,
      acousticStrengthDb,
      vibrationRms,
      pressureStartPsi,
      pressureEndPsi,
      pressureDropRatePsiMin,
      flowInletLpm,
      flowOutletLpm,
      flowLossLpm,
      injectedFaultIntensity: manualIntensity,
      ...evaluation,
    };
  });
}

export function buildTelemetrySnapshot(segments: PipelineSegment[], date = new Date()): TelemetryPoint {
  const totalIn = segments.reduce((acc, s) => acc + s.flowInletLpm, 0);
  const totalOut = segments.reduce((acc, s) => acc + s.flowOutletLpm, 0);
  const totalLoss = segments.reduce((acc, s) => acc + Math.max(0, s.flowLossLpm - 6), 0);
  const avgP = segments.reduce((acc, s) => acc + s.pressureEndPsi, 0) / segments.length;
  const minP = Math.min(...segments.map((s) => s.pressureEndPsi));
  const peakDb = Math.max(...segments.map((s) => s.acousticStrengthDb));
  const avgHz = segments.reduce((acc, s) => acc + s.acousticFreqHz, 0) / segments.length;
  const maxProb = Math.max(...segments.map((s) => s.leakProbability));

  const leakPenalty = segments.reduce((acc, s) => {
    if (s.status === 'leak') return acc + (s.severity === 'High' ? 14 : s.severity === 'Medium' ? 9 : 5);
    if (s.status === 'suspicious') return acc + 3.5;
    return acc;
  }, 0);
  const healthScore = clamp(Math.round((100 - leakPenalty) * 10) / 10, 42, 100);

  const timeShort = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return {
    timestamp: date.toISOString(),
    timeShort,
    avgPressurePsi: round1(avgP),
    minPressurePsi: round1(minP),
    totalFlowInletLpm: round1(totalIn),
    totalFlowOutletLpm: round1(totalOut),
    estimatedLossLpm: round1(totalLoss),
    peakAcousticDb: round1(peakDb),
    avgFrequencyHz: Math.round(avgHz),
    maxLeakProbability: maxProb,
    healthScore,
  };
}

export function seedInitialHistory(
  preset: SimulationPresetId,
  weights: DetectionWeights,
  manualInjections: Record<string, number>
): { segments: PipelineSegment[]; history: TelemetryPoint[] } {
  let segs: PipelineSegment[] | null = null;
  const history: TelemetryPoint[] = [];
  const now = Date.now();

  for (let i = 15; i >= 0; i--) {
    segs = stepSimulationSegments(segs, preset, 16 - i, weights, manualInjections);
    const pointTime = new Date(now - i * 2000);
    history.push(buildTelemetrySnapshot(segs, pointTime));
  }

  return {
    segments: segs!,
    history,
  };
}

export function generateAcousticSpectrum(segment: PipelineSegment): FrequencyBin[] {
  const bands = [150, 300, 450, 600, 800, 1000, 1250, 1500, 1750, 2000, 2300];
  const centerFreq = segment.acousticFreqHz;
  const peakBoost = Math.max(0, segment.acousticStrengthDb - 36);

  return bands.map((freq) => {
    const distance = Math.abs(freq - centerFreq);
    const gaussian = Math.exp(-(distance * distance) / (2 * 320 * 320));
    const baseline = 26 + (freq < 600 ? 8 : 2);
    const amplitude = round1(clamp(baseline + peakBoost * gaussian + (Math.random() - 0.5) * 2.5, 18, 95));
    return {
      freqHz: freq,
      label: `${freq} Hz`,
      amplitudeDb: amplitude,
      baselineDb: round1(baseline),
      isAnomalyBand: freq >= 800 && amplitude > 52,
    };
  });
}

export function buildAlertsFromSegments(
  segments: PipelineSegment[],
  existingAlerts: PipelineAlert[]
): PipelineAlert[] {
  const nextAlerts = [...existingAlerts];
  const nowStr = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  for (const seg of segments) {
    if (seg.status === 'leak' && seg.severity) {
      const hasOpenForSegment = nextAlerts.some(
        (a) => a.segmentId === seg.id && a.status !== 'Resolved'
      );
      if (!hasOpenForSegment) {
        const meterMark = seg.estimatedLeakMeters ?? Math.round(seg.lengthKm * 500);
        nextAlerts.unshift({
          id: `ALT-${seg.code}-${Date.now().toString().slice(-4)}`,
          timestamp: `${new Date().toLocaleDateString()} · ${nowStr}`,
          segmentId: seg.id,
          segmentCode: seg.code,
          segmentName: seg.name,
          sector: seg.sector,
          estimatedLocation: `${meterMark.toLocaleString()} m from ${seg.sensorStart.label} (±${seg.confidenceRadiusMeters ?? 18} m)`,
          severity: seg.severity,
          probability: seg.leakProbability,
          status: 'Active',
          readings: {
            acousticDb: seg.acousticStrengthDb,
            acousticHz: seg.acousticFreqHz,
            pressurePsi: seg.pressureEndPsi,
            flowLossLpm: seg.flowLossLpm,
          },
          suggestedAction: seg.recommendation,
        });
      }
    }
  }

  return nextAlerts.slice(0, 30);
}

export const HISTORICAL_TRENDS: HistoricalTrendPoint[] = [
  { day: 'Mon', leaksDetected: 1, waterLossM3: 18.4, avgHealthPct: 96.2, falsePositives: 0 },
  { day: 'Tue', leaksDetected: 1, waterLossM3: 21.0, avgHealthPct: 95.1, falsePositives: 1 },
  { day: 'Wed', leaksDetected: 2, waterLossM3: 44.5, avgHealthPct: 91.4, falsePositives: 0 },
  { day: 'Thu', leaksDetected: 1, waterLossM3: 29.8, avgHealthPct: 93.8, falsePositives: 0 },
  { day: 'Fri', leaksDetected: 2, waterLossM3: 52.1, avgHealthPct: 89.6, falsePositives: 1 },
  { day: 'Sat', leaksDetected: 1, waterLossM3: 24.3, avgHealthPct: 94.5, falsePositives: 0 },
  { day: 'Today', leaksDetected: 2, waterLossM3: 38.7, avgHealthPct: 90.2, falsePositives: 0 },
];

export function psiToBar(psi: number): number {
  return Math.round(psi * 0.0689476 * 100) / 100;
}
