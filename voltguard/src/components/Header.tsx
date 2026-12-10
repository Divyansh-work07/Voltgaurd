import React, { useState, useEffect } from 'react';
import { useSimulation } from '../context/SimulationContext';
import {
  Zap,
  Shield,
  Activity,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  Clock,
  Radio,
  Sliders,
  HelpCircle
} from 'lucide-react';

interface HeaderProps {
  onOpenSettings?: () => void;
  onOpenHelp?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, onOpenHelp }) => {
  const {
    isRunning,
    togglePause,
    speed,
    setSpeed,
    resetSimulation,
    overallRiskScore,
    cyberRisk,
    physicsRisk,
    settings,
    updateSettings,
    incidents,
    events,
    activeScenario,
    playSound
  } = useSimulation();

  const [timeStr, setTimeStr] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString() + ' UTC');
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const unreadCount = incidents.filter(i => i.status === 'NEW').length;

  const statusColor =
    overallRiskScore > 75
      ? 'text-rose-400 bg-rose-500/10 border-rose-500/40'
      : overallRiskScore > 35
      ? 'text-amber-400 bg-amber-500/10 border-amber-500/40'
      : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';

  const statusLabel =
    overallRiskScore > 75 ? 'CRITICAL BREACH' : overallRiskScore > 35 ? 'ELEVATED RISK' : 'DEFENSE NOMINAL';

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/90 border-b border-cyan-500/20 backdrop-blur-xl px-4 py-2.5 flex items-center justify-between shadow-md">
      {/* Left: Branding & Status */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(0,242,254,0.4)]">
            <Zap className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-base font-extrabold tracking-wider font-mono text-slate-100">
                VOLTGUARD
              </span>
              <span className="text-[10px] px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded font-mono">
                OT-IDS
              </span>
            </div>
            <div className="text-[10px] font-mono text-slate-400 hidden sm:block">
              Physics-Aware Industrial Defense
            </div>
          </div>
        </div>

        {/* Global Security Status Badge */}
        <div className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-md border text-xs font-mono font-semibold ${statusColor}`}>
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          <span>{statusLabel}</span>
          <span className="text-slate-400">({overallRiskScore}/100)</span>
        </div>

        {/* Active Scenario Indicator if any */}
        {activeScenario && (
          <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-md border border-rose-500/40 bg-rose-950/30 text-rose-300 text-xs font-mono">
            <Radio className="w-3.5 h-3.5 text-rose-400 animate-spin" />
            <span>SCENARIO ACTIVE: {activeScenario.name}</span>
          </div>
        )}
      </div>

      {/* Center: Live Simulation Controls */}
      <div className="flex items-center space-x-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
        <button
          onClick={togglePause}
          title={isRunning ? 'Pause Simulation' : 'Resume Simulation'}
          className="p-1 text-slate-300 hover:text-cyan-400 transition-colors"
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-400" />}
        </button>

        {/* Speed multiplier selector */}
        <div className="flex items-center space-x-0.5">
          {[1.0, 2.0, 5.0].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-1.5 py-0.5 text-[11px] font-mono rounded transition-colors ${
                speed === s
                  ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        <div className="h-3 w-px bg-slate-700" />

        <button
          onClick={resetSimulation}
          title="Reset Simulation Baseline"
          className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right: Clock, Audio, Alerts, Notifications */}
      <div className="flex items-center space-x-2.5">
        {/* Real-time Clock */}
        <div className="hidden sm:flex items-center space-x-1.5 text-xs font-mono text-slate-400">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>{timeStr}</span>
        </div>

        <button
          onClick={() => {
            onOpenHelp?.();
            playSound('click');
          }}
          title="Help"
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            onOpenSettings?.();
            playSound('click');
          }}
          title="System settings"
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"
        >
          <Sliders className="w-4 h-4" />
        </button>

        {/* Audio Toggle */}
        <button
          onClick={() => {
            updateSettings({ soundEnabled: !settings.soundEnabled });
            playSound('click');
          }}
          title={settings.soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
          className={`p-1.5 rounded-lg border transition-colors ${
            settings.soundEnabled
              ? 'bg-slate-900 text-cyan-400 border-cyan-500/30 hover:bg-slate-800'
              : 'bg-slate-900/50 text-slate-500 border-slate-800 hover:text-slate-300'
          }`}
        >
          {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Notifications Dropdown Toggle */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              playSound('click');
            }}
            className="relative p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-black text-[9px] font-mono font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-950 border border-cyan-500/30 rounded-xl p-3 shadow-2xl z-50">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                <span className="text-xs font-mono font-bold text-slate-200">ACTIVE OT INCIDENTS</span>
                <span className="text-[10px] font-mono text-cyan-400">{incidents.length} total</span>
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2 font-mono text-xs">
                {incidents.length === 0 ? (
                  <div className="text-center py-4 text-slate-500 text-[11px]">
                    Zero active incidents. ICS perimeter secure.
                  </div>
                ) : (
                  incidents.slice(0, 5).map(inc => (
                    <div
                      key={inc.id}
                      className="p-2 rounded bg-slate-900/70 border border-slate-800 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-rose-400 text-[11px]">{inc.id}</span>
                        <span className="text-[9px] px-1 bg-slate-800 rounded text-slate-400">
                          {inc.severity}
                        </span>
                      </div>
                      <div className="text-slate-200 text-[11px] truncate">{inc.title}</div>
                      <div className="text-[10px] text-slate-400 mt-1 flex justify-between">
                        <span>{inc.affectedAssetName}</span>
                        <span className="text-cyan-400">{inc.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
