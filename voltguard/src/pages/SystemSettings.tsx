import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import {
  Settings,
  Sliders,
  Volume2,
  VolumeX,
  RotateCcw,
  Shield,
  Eye,
  CheckCircle2,
  Palette,
  Cpu
} from 'lucide-react';

export const SystemSettings: React.FC = () => {
  const { settings, updateSettings, resetSettings, playSound } = useSimulation();

  const handleCyberWeightChange = (newCyber: number) => {
    const cyber = Math.max(0, Math.min(1, newCyber));
    const physics = Math.round((1.0 - cyber) * 100) / 100;
    updateSettings({ cyberWeight: cyber, physicsWeight: physics });
  };

  return (
    <div className="space-y-4 pb-8 max-w-4xl mx-auto font-mono text-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] tracking-widest text-cyan-400 uppercase font-semibold">
            SYSTEM PARAMETERS & CALIBRATION
          </div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <span>VOLTGUARD IDS System Settings</span>
          </h2>
        </div>

        <button
          onClick={resetSettings}
          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors flex items-center space-x-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Defaults</span>
        </button>
      </div>

      {/* 1. Cyber-Physical Scoring Weights */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3">
        <div className="border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">Cyber vs Physics Risk Scoring Weights</h3>
          </div>
          <p className="text-slate-400 text-[11px] mt-0.5">
            Combined Risk = (Cyber Risk × Cyber Weight) + (Physics Risk × Physics Weight)
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <div>
            <div className="flex justify-between text-slate-200 mb-1">
              <span>Cyber Weight: {(settings.cyberWeight * 100).toFixed(0)}%</span>
              <span>Physics Weight: {(settings.physicsWeight * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.cyberWeight}
              onChange={(e) => handleCyberWeightChange(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span>Mode: {settings.cyberWeight === 0.5 ? 'Balanced Cyber-Physical' : settings.cyberWeight > 0.5 ? 'Cyber Prioritized' : 'Physics Prioritized'}</span>
            <span className="text-cyan-400 font-bold">Sum: 100% Normalized</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3">
        <div className="border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-slate-100">Simulation & detection sensitivity</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="font-bold text-slate-200">Simulation speed</span>
            <select
              className="mt-2 w-full rounded bg-slate-950 border border-slate-700 px-2 py-1.5 text-slate-200"
              value={settings.simulationSpeed}
              onChange={e => updateSettings({ simulationSpeed: Number(e.target.value) })}
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={5}>5x</option>
            </select>
          </label>
          <label className="block p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="font-bold text-slate-200">Alert threshold sensitivity</span>
            <select
              className="mt-2 w-full rounded bg-slate-950 border border-slate-700 px-2 py-1.5 text-slate-200"
              value={settings.alertThresholdSensitivity}
              onChange={e => updateSettings({ alertThresholdSensitivity: e.target.value as typeof settings.alertThresholdSensitivity })}
            >
              <option value="LOW">Low (wider tolerance)</option>
              <option value="BALANCED">Balanced</option>
              <option value="HIGH">High (tighter rules)</option>
            </select>
          </label>
          <label className="block p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="font-bold text-slate-200">Animation intensity</span>
            <select
              className="mt-2 w-full rounded bg-slate-950 border border-slate-700 px-2 py-1.5 text-slate-200"
              value={settings.animationIntensity}
              onChange={e => updateSettings({ animationIntensity: e.target.value as typeof settings.animationIntensity })}
            >
              <option value="FULL">Full</option>
              <option value="REDUCED">Reduced</option>
              <option value="MINIMAL">Minimal</option>
            </select>
          </label>
          <label className="block p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="font-bold text-slate-200">Theme accent</span>
            <select
              className="mt-2 w-full rounded bg-slate-950 border border-slate-700 px-2 py-1.5 text-slate-200"
              value={settings.themeAccent}
              onChange={e => updateSettings({ themeAccent: e.target.value as typeof settings.themeAccent })}
            >
              <option value="CYAN">Electric cyan</option>
              <option value="VIOLET">Neon violet</option>
              <option value="AMBER">Amber</option>
              <option value="EMERALD">Emerald</option>
            </select>
          </label>
        </div>
      </div>

      {/* 2. Audio & Sound Effects */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3">
        <div className="border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2">
            <Volume2 className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-slate-100">Tactical Web Audio Synthesizer</h3>
          </div>
          <p className="text-slate-400 text-[11px] mt-0.5">
            Authentic procedural sci-fi audio effects synthesized in-browser via the Web Audio API.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-bold text-slate-200">Audio Feedback</div>
              <div className="text-[10px] text-slate-400">Tactical blips, alarms, and cues</div>
            </div>
            <button
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`px-3 py-1.5 rounded font-bold transition-colors ${
                settings.soundEnabled
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                  : 'bg-slate-800 text-slate-500 border border-slate-700'
              }`}
            >
              {settings.soundEnabled ? 'ENABLED' : 'MUTED'}
            </button>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex justify-between text-slate-200">
              <span className="font-bold">Master Volume</span>
              <span className="text-cyan-400 font-bold">{(settings.soundVolume * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              disabled={!settings.soundEnabled}
              value={settings.soundVolume}
              onChange={(e) => updateSettings({ soundVolume: Number(e.target.value) })}
              className="w-full accent-cyan-400 cursor-pointer disabled:opacity-30"
            />
          </div>
        </div>
      </div>

      {/* 3. Visual Performance & Motion Preferences */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3">
        <div className="border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">Visual Performance & Accessibility</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-bold text-slate-200">Reduced Motion</div>
              <div className="text-[10px] text-slate-400">Disable 3D flybys and intense scanlines</div>
            </div>
            <button
              onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
              className={`px-3 py-1.5 rounded font-bold transition-colors ${
                settings.reducedMotion
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {settings.reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div>
              <div className="font-bold text-slate-200">Auto-Quarantine on Critical Alert</div>
              <div className="text-[10px] text-slate-400">Automatically isolate compromised assets in simulation</div>
            </div>
            <button
              onClick={() => updateSettings({ autoContainOnCritical: !settings.autoContainOnCritical })}
              className={`px-3 py-1.5 rounded font-bold transition-colors ${
                settings.autoContainOnCritical
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {settings.autoContainOnCritical ? 'ACTIVE' : 'DISABLED'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
