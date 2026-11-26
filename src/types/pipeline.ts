export type NavigationTab =
  | 'dashboard'
  | 'acoustic'
  | 'pressure'
  | 'flow'
  | 'ai-detection'
  | 'map'
  | 'alerts'
  | 'reports';

export type SegmentHealthStatus = 'normal' | 'suspicious' | 'leak';

export type LeakSeverity = 'Low' | 'Medium' | 'High';

export type AlertStatus = 'Active' | 'Acknowledged' | 'Resolved';

export type PressureUnit = 'PSI' | 'bar';

export type SimulationPresetId =
  | 'normal'
  | 'micro-leak-b4'
  | 'trunk-surge-a2'
  | 'dual-anomaly';

export interface Coordinates {
  x: number;
  y: number;
}

export interface PipelineSegment {
  id: string;
  code: string;
  name: string;
  sector: string;
  lengthKm: number;
  diameterMm: number;
  material: string;
  installYear: number;
  depthMeters: number;
  baselinePressurePsi: number;
  baselineFlowLpm: number;
  path: Coordinates[];
  sensorStart: {
    id: string;
    label: string;
    position: Coordinates;
  };
  sensorEnd: {
    id: string;
    label: string;
    position: Coordinates;
  };
  // Simulated real-time measurements
  acousticFreqHz: number;
  acousticStrengthDb: number;
  vibrationRms: number;
  pressureStartPsi: number;
  pressureEndPsi: number;
  pressureDropRatePsiMin: number;
  flowInletLpm: number;
  flowOutletLpm: number;
  flowLossLpm: number;
  // Prototype AI outputs
  leakProbability: number; // 0 to 100
  status: SegmentHealthStatus;
  severity: LeakSeverity | null;
  estimatedLeakRatio: number | null; // 0.0 - 1.0 along path
  estimatedLeakMeters: number | null;
  confidenceRadiusMeters: number | null;
  abnormalPatterns: string[];
  recommendation: string;
  // Manual injection override (if user injects a simulated leak)
  injectedFaultIntensity: number; // 0 = natural/preset, 0.25..1.0 = user-injected
}

export interface TelemetryPoint {
  timestamp: string;
  timeShort: string;
  avgPressurePsi: number;
  minPressurePsi: number;
  totalFlowInletLpm: number;
  totalFlowOutletLpm: number;
  estimatedLossLpm: number;
  peakAcousticDb: number;
  avgFrequencyHz: number;
  maxLeakProbability: number;
  healthScore: number;
}

export interface FrequencyBin {
  freqHz: number;
  label: string;
  amplitudeDb: number;
  baselineDb: number;
  isAnomalyBand: boolean;
}

export interface PipelineAlert {
  id: string;
  timestamp: string;
  segmentId: string;
  segmentCode: string;
  segmentName: string;
  sector: string;
  estimatedLocation: string;
  severity: LeakSeverity;
  probability: number;
  status: AlertStatus;
  readings: {
    acousticDb: number;
    acousticHz: number;
    pressurePsi: number;
    flowLossLpm: number;
  };
  suggestedAction: string;
  acknowledgedBy?: string;
}

export interface DetectionWeights {
  acousticWeight: number;
  pressureWeight: number;
  flowWeight: number;
  alertThresholdPercent: number;
}

export interface HistoricalTrendPoint {
  day: string;
  leaksDetected: number;
  waterLossM3: number;
  avgHealthPct: number;
  falsePositives: number;
}
