/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AcousticModule } from './components/AcousticModule';
import { AiDetectionModule } from './components/AiDetectionModule';
import { AlertsModule } from './components/AlertsModule';
import { FlowModule } from './components/FlowModule';
import { LocalizationMap } from './components/LocalizationMap';
import { OverviewDashboard } from './components/OverviewDashboard';
import { PressureModule } from './components/PressureModule';
import { ReportsModule } from './components/ReportsModule';
import { Sidebar } from './components/Sidebar';
import {
  buildAlertsFromSegments,
  buildTelemetrySnapshot,
  seedInitialHistory,
  stepSimulationSegments,
} from './engine/simulationEngine';
import {
  AlertStatus,
  DetectionWeights,
  NavigationTab,
  PipelineAlert,
  PipelineSegment,
  SimulationPresetId,
  TelemetryPoint,
} from './types/pipeline';

const DEFAULT_WEIGHTS: DetectionWeights = {
  acousticWeight: 0.4,
  pressureWeight: 0.3,
  flowWeight: 0.3,
  alertThresholdPercent: 60,
};

const ALERTS_STORAGE_KEY = 'aquapulse_alerts_v1';
const WEIGHTS_STORAGE_KEY = 'aquapulse_weights_v1';

const TAB_TITLES: Record<NavigationTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Infrastructure Overview',
    subtitle: 'Detect Early. Locate Precisely. Save Every Drop.',
  },
  acoustic: {
    title: 'Acoustic Leak Detection',
    subtitle: 'Simulated hydrophone sound-wave signals, FFT frequencies & vibration analysis',
  },
  pressure: {
    title: 'Pressure Monitoring',
    subtitle: 'Simulated hydraulic line pressure (PSI / bar) & transient drop detection',
  },
  flow: {
    title: 'Flow Rate Analysis',
    subtitle: 'Simulated inlet vs outlet L/min balance & water loss estimation',
  },
  'ai-detection': {
    title: 'AI-Based Leak Detection',
    subtitle: 'Prototype multi-sensor anomaly fusion & severity classification',
  },
  map: {
    title: 'Leak Localization Map',
    subtitle: 'Interactive municipal pipeline topology & estimated breach coordinates',
  },
  alerts: {
    title: 'Alerts & Maintenance Dispatch',
    subtitle: 'Active leakage notifications, sensor snapshots & field recommendations',
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Pipeline performance trends, historical logs & downloadable PDF audit',
  },
};

function loadStoredWeights(): DetectionWeights {
  try {
    const raw = localStorage.getItem(WEIGHTS_STORAGE_KEY);
    if (!raw) return DEFAULT_WEIGHTS;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.acousticWeight === 'number' &&
      typeof parsed?.pressureWeight === 'number' &&
      typeof parsed?.flowWeight === 'number' &&
      typeof parsed?.alertThresholdPercent === 'number'
    ) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_WEIGHTS;
}

function loadStoredAlerts(initialSegments: PipelineSegment[]): PipelineAlert[] {
  try {
    const raw = localStorage.getItem(ALERTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return buildAlertsFromSegments(initialSegments, []);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [preset, setPreset] = useState<SimulationPresetId>('trunk-surge-a2');
  const [weights, setWeights] = useState<DetectionWeights>(() => loadStoredWeights());
  const [manualInjections, setManualInjections] = useState<Record<string, number>>({});
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>('seg-a2');

  const initialSeed = useMemo(
    () => seedInitialHistory('trunk-surge-a2', loadStoredWeights(), {}),
    []
  );

  const [segments, setSegments] = useState<PipelineSegment[]>(initialSeed.segments);
  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>(initialSeed.history);
  const [alerts, setAlerts] = useState<PipelineAlert[]>(() =>
    loadStoredAlerts(initialSeed.segments)
  );

  const tickRef = useRef(17);

  // Persist weights & alerts locally
  useEffect(() => {
    try {
      localStorage.setItem(WEIGHTS_STORAGE_KEY, JSON.stringify(weights));
    } catch {
      // ignore
    }
  }, [weights]);

  useEffect(() => {
    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  // Immediate re-evaluation when scenario, weights, or manual fault injections change
  const runSingleSimulationStep = (
    nextPreset = preset,
    nextWeights = weights,
    nextInjections = manualInjections
  ) => {
    tickRef.current += 1;
    setSegments((prevSegs) => {
      const updated = stepSimulationSegments(
        prevSegs,
        nextPreset,
        tickRef.current,
        nextWeights,
        nextInjections
      );
      const snap = buildTelemetrySnapshot(updated, new Date());
      setTelemetry((prevHist) => [...prevHist.slice(-29), snap]);
      setAlerts((prevAlerts) => buildAlertsFromSegments(updated, prevAlerts));
      return updated;
    });
  };

  // Continuous live telemetry stream
  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => {
      runSingleSimulationStep(preset, weights, manualInjections);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isLive, preset, weights, manualInjections]);

  const handlePresetChange = (nextPreset: SimulationPresetId) => {
    setPreset(nextPreset);
    setManualInjections({});
    runSingleSimulationStep(nextPreset, weights, {});
  };

  const handleUpdateWeights = (nextWeights: DetectionWeights) => {
    setWeights(nextWeights);
    runSingleSimulationStep(preset, nextWeights, manualInjections);
  };

  const handleResetWeights = () => {
    setWeights(DEFAULT_WEIGHTS);
    runSingleSimulationStep(preset, DEFAULT_WEIGHTS, manualInjections);
  };

  const handleInjectFault = (segmentId: string, intensity: number) => {
    const nextInjections = { ...manualInjections, [segmentId]: intensity };
    if (intensity <= 0) {
      delete nextInjections[segmentId];
    }
    setManualInjections(nextInjections);
    runSingleSimulationStep(preset, weights, nextInjections);
  };

  const handleUpdateAlertStatus = (alertId: string, status: AlertStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status } : a))
    );
  };

  const handleClearResolvedAlerts = () => {
    setAlerts((prev) => prev.filter((a) => a.status !== 'Resolved'));
  };

  const handleInspectOnMap = (segmentId: string) => {
    setSelectedSegmentId(segmentId);
    setActiveTab('map');
  };

  const activeAlertCount = alerts.filter((a) => a.status === 'Active').length;
  const headerMeta = TAB_TITLES[activeTab];

  return (
    <div className="min-h-screen flex bg-[#060D1A] text-slate-100 relative overflow-x-clip">
      {/* Subtle Ambient Background Gradient */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 18% 12%, rgba(6, 182, 212, 0.11), transparent 42%), radial-gradient(circle at 82% 85%, rgba(37, 99, 235, 0.10), transparent 44%)',
        }}
        aria-hidden="true"
      />

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeAlertCount={activeAlertCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isLive={isLive}
      />

      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 bg-[#060D1A]/85 backdrop-blur-md border-b border-cyan-500/15 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
                  {headerMeta.title}
                </h1>
                <p className="text-xs text-slate-400 truncate">
                  {headerMeta.subtitle} · Simulated Telemetry
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsLive((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isLive
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/35 hover:bg-cyan-500/25'
                    : 'bg-amber-500/20 text-amber-200 border border-amber-400/35 hover:bg-amber-500/30'
                }`}
              >
                {isLive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pause Stream</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Resume Stream</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeTab === 'dashboard' && (
                  <OverviewDashboard
                    segments={segments}
                    telemetry={telemetry}
                    preset={preset}
                    onPresetChange={handlePresetChange}
                    isLive={isLive}
                    onNavigate={setActiveTab}
                    onInspectSegment={handleInspectOnMap}
                  />
                )}

                {activeTab === 'acoustic' && (
                  <AcousticModule
                    segments={segments}
                    selectedSegmentId={selectedSegmentId}
                    onSelectSegment={setSelectedSegmentId}
                    isLive={isLive}
                  />
                )}

                {activeTab === 'pressure' && (
                  <PressureModule
                    segments={segments}
                    telemetry={telemetry}
                    selectedSegmentId={selectedSegmentId}
                    onSelectSegment={setSelectedSegmentId}
                  />
                )}

                {activeTab === 'flow' && (
                  <FlowModule segments={segments} telemetry={telemetry} />
                )}

                {activeTab === 'ai-detection' && (
                  <AiDetectionModule
                    segments={segments}
                    weights={weights}
                    onUpdateWeights={handleUpdateWeights}
                    onResetWeights={handleResetWeights}
                    onInjectFault={handleInjectFault}
                    onNavigateToMap={handleInspectOnMap}
                  />
                )}

                {activeTab === 'map' && (
                  <LocalizationMap
                    segments={segments}
                    selectedSegmentId={selectedSegmentId}
                    onSelectSegment={setSelectedSegmentId}
                    onInjectFault={handleInjectFault}
                  />
                )}

                {activeTab === 'alerts' && (
                  <AlertsModule
                    alerts={alerts}
                    onUpdateAlertStatus={handleUpdateAlertStatus}
                    onClearResolved={handleClearResolvedAlerts}
                    onLocateSegment={handleInspectOnMap}
                  />
                )}

                {activeTab === 'reports' && (
                  <ReportsModule
                    segments={segments}
                    alerts={alerts}
                    telemetry={telemetry}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
