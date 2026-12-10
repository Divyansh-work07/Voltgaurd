import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import {
  LayoutDashboard,
  Box,
  Activity,
  ShieldAlert,
  Binary,
  Swords,
  Layers,
  FileSpreadsheet,
  BarChart3,
  GraduationCap,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export type ActiveModule =
  | 'command-center'
  | '3d-world'
  | 'live-monitoring'
  | 'threat-intel'
  | 'physics-engine'
  | 'attack-simulator'
  | 'asset-explorer'
  | 'incident-response'
  | 'analytics-reports'
  | 'learn-missions'
  | 'system-settings';

interface SidebarProps {
  activeModule: ActiveModule;
  onSelectModule: (mod: ActiveModule) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItem {
  id: ActiveModule;
  label: string;
  badge?: string;
  icon: React.ElementType;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse
}) => {
  const { incidents, userProgress, playSound } = useSimulation();

  const newIncidentsCount = incidents.filter(i => i.status === 'NEW').length;

  const navItems: NavItem[] = [
    { id: 'command-center', label: 'Command Center', icon: LayoutDashboard },
    { id: '3d-world', label: '3D Industrial World', icon: Box, badge: '3D' },
    { id: 'live-monitoring', label: 'Live Monitoring', icon: Activity },
    { id: 'threat-intel', label: 'Threat Intelligence', icon: ShieldAlert },
    { id: 'physics-engine', label: 'Physics Engine', icon: Binary },
    { id: 'attack-simulator', label: 'Attack Simulator', icon: Swords, badge: '8 Scen' },
    { id: 'asset-explorer', label: 'Asset Explorer', icon: Layers },
    {
      id: 'incident-response',
      label: 'Incident Response',
      icon: FileSpreadsheet,
      badge: newIncidentsCount > 0 ? `${newIncidentsCount}` : undefined
    },
    { id: 'analytics-reports', label: 'Analytics & Reports', icon: BarChart3 },
    {
      id: 'learn-missions',
      label: 'Learn & Missions',
      icon: GraduationCap,
      badge: `Lv.${userProgress.level}`
    },
    { id: 'system-settings', label: 'System Settings', icon: Settings }
  ];

  return (
    <aside
      className={`relative flex flex-col bg-slate-950/95 border-r border-cyan-500/20 backdrop-blur-xl transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Sidebar Collapse Toggle */}
      <div className="flex items-center justify-between p-3 border-b border-slate-800">
        {!collapsed && (
          <div className="text-[11px] font-mono tracking-widest text-cyan-400 font-bold uppercase">
            OPERATIONS MATRIX
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1 rounded text-slate-400 hover:text-cyan-400 hover:bg-slate-900 transition-colors ml-auto"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectModule(item.id);
                playSound('tab');
              }}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center rounded-lg px-2.5 py-2 text-xs font-mono transition-all duration-150 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/10 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,242,254,0.15)] font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 transition-transform ${
                  isActive ? 'text-cyan-400 scale-110' : 'group-hover:scale-105'
                }`}
              />

              {!collapsed && (
                <span className="ml-3 truncate text-left flex-1">{item.label}</span>
              )}

              {/* Badge */}
              {item.badge && !collapsed && (
                <span
                  className={`ml-1.5 px-1.5 py-0.5 text-[9px] rounded font-bold ${
                    item.id === 'incident-response' && newIncidentsCount > 0
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                      : 'bg-slate-800 text-cyan-400 border border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {/* Active neon tick indicator */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-cyan-400 rounded-r-full shadow-[0_0_8px_#00f2fe]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile / XP Pill */}
      {!collapsed ? (
        <div className="p-3 border-t border-slate-800 bg-slate-950/60">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
            <span className="text-slate-200 font-bold">{userProgress.rankTitle}</span>
            <span className="text-cyan-400 font-bold">{userProgress.xp} XP</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
              style={{ width: `${Math.min(100, (userProgress.xp % 300) / 3)}%` }}
            />
          </div>
          <div className="mt-1 text-[9px] font-mono text-slate-500 flex justify-between">
            <span>Level {userProgress.level}</span>
            <span>Next: {(userProgress.level * 300)} XP</span>
          </div>
        </div>
      ) : (
        <div className="p-2 border-t border-slate-800 flex justify-center text-xs font-mono font-bold text-cyan-400">
          L{userProgress.level}
        </div>
      )}
    </aside>
  );
};
