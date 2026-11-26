import {
  Activity,
  AudioWaveform,
  BellRing,
  BrainCircuit,
  Droplets,
  FileBarChart2,
  Gauge,
  LayoutDashboard,
  MapPin,
  X,
} from 'lucide-react';
import { NavigationTab } from '../types/pipeline';

interface SidebarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  activeAlertCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isLive: boolean;
}

const NAV_ITEMS: {
  id: NavigationTab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'acoustic', label: 'Acoustic Sensing', icon: AudioWaveform },
  { id: 'pressure', label: 'Pressure Monitor', icon: Gauge },
  { id: 'flow', label: 'Flow Rate Analysis', icon: Activity },
  { id: 'ai-detection', label: 'AI Leak Detection', icon: BrainCircuit },
  { id: 'map', label: 'Localization Map', icon: MapPin },
  { id: 'alerts', label: 'Alerts & Dispatch', icon: BellRing },
  { id: 'reports', label: 'Reports & PDF', icon: FileBarChart2 },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  activeAlertCount,
  mobileOpen,
  onCloseMobile,
  isLive,
}: SidebarProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-[#071122]/95 border-r border-cyan-500/15 px-4 py-5">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-2 pb-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0">
            <Droplets className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold tracking-tight text-white truncate">AquaPulse</div>
            <div className="text-[11px] text-cyan-300/80 truncate">Smart Water Grid</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 mt-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/55 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-300' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'alerts' && activeAlertCount > 0 && (
                <span className="text-xs font-mono font-semibold text-rose-400 tabular-nums shrink-0">
                  {activeAlertCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Simulation Mode Disclosure */}
      <div className="pt-4 mt-4 border-t border-slate-800/80 px-2 space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isLive ? 'bg-cyan-400' : 'bg-amber-400'
            }`}
            aria-hidden="true"
          />
          <span className="font-medium">
            {isLive ? 'Live Telemetry Stream' : 'Stream Paused'}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Simulated sensor telemetry and prototype multi-sensor anomaly scoring. No physical SCADA hardware connected.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">{navContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{navContent}</aside>
        </div>
      )}
    </>
  );
}
