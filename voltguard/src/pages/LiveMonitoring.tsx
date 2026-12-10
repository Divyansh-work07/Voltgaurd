import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { TelemetryChart } from '../components/TelemetryChart';
import {
  Activity,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Filter,
  AlertTriangle,
  Clock,
  Layers,
  CheckCircle2
} from 'lucide-react';

export const LiveMonitoring: React.FC = () => {
  const {
    assets,
    selectedAssetId,
    selectedAsset,
    selectAsset,
    isRunning,
    togglePause,
    speed,
    setSpeed,
    resetSimulation,
    rules,
    updateRuleThreshold,
    startScenario,
    scenarios,
    playSound
  } = useSimulation();

  const [activeTab, setActiveTab] = useState<'TELEMETRY' | 'THRESHOLDS' | 'RAW_STREAM'>('TELEMETRY');
  const [filterType, setFilterType] = useState<string>('ALL');

  const filteredAssets = assets.filter(a => {
    if (filterType === 'ALL') return true;
    return a.type === filterType;
  });

  return (
    <div className="space-y-4 pb-8">
      {/* Module Header & Global Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
            SYNCHRONOUS TELEMETRY ENGINE
          </div>
          <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2">
            <span>OT Process & Network Live Monitoring</span>
          </h2>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Pause / Play */}
          <button
            onClick={togglePause}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 ${
              isRunning
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunning ? 'Pause Engine' : 'Resume Engine'}</span>
          </button>

          {/* Speed Buttons */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs font-mono">
            {[1, 2, 5].map(s => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 rounded transition-colors ${
                  speed === s
                    ? 'bg-cyan-500/20 text-cyan-400 font-bold border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            onClick={resetSimulation}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 transition-colors"
            title="Reset Simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
        {(
          [
            ['TELEMETRY', 'Live Process Trends'],
            ['THRESHOLDS', 'Calibration & Threshold Limits'],
            ['RAW_STREAM', 'Simulated Telemetry Stream']
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => {
              setActiveTab(key);
              playSound('tab');
            }}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-colors ${
              activeTab === key
                ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: TELEMETRY TRENDS & GAUGES */}
      {activeTab === 'TELEMETRY' && (
        <div className="space-y-4">
          {/* Asset Selector Cards */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            <span className="text-xs font-mono text-slate-400 flex items-center space-x-1 pl-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Asset:</span>
            </span>
            {assets.map(a => (
              <button
                key={a.id}
                onClick={() => {
                  selectAsset(a.id);
                  playSound('click');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-colors ${
                  selectedAssetId === a.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(0,242,254,0.2)]'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {a.id}
              </button>
            ))}
          </div>

          {/* Main Chart for Selected Asset */}
          {selectedAsset && (
            <TelemetryChart
              data={selectedAsset.telemetryHistory}
              assetName={selectedAsset.name}
              height={260}
            />
          )}

          {/* Real-time Industrial Variables Grid */}
          {selectedAsset && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {[
                { label: 'Pressure', val: `${selectedAsset.telemetry.pressure.toFixed(1)} PSI`, warn: selectedAsset.telemetry.pressure > 95 },
                { label: 'Flow Rate', val: `${selectedAsset.telemetry.flowRate.toFixed(1)} GPM` },
                { label: 'Vibration', val: `${selectedAsset.telemetry.vibration.toFixed(2)} mm/s`, warn: selectedAsset.telemetry.vibration > 4.5 },
                { label: 'Temperature', val: `${selectedAsset.telemetry.temperature.toFixed(1)} °C`, warn: selectedAsset.telemetry.temperature > 85 },
                { label: 'Shaft Speed', val: `${selectedAsset.telemetry.speed} RPM` },
                { label: 'Valve Feedback', val: `${selectedAsset.telemetry.valvePosition.toFixed(1)} %` },
                { label: 'Network Rate', val: `${selectedAsset.telemetry.networkPacketRate} pps`, warn: selectedAsset.telemetry.networkPacketRate > 5000 },
                { label: 'PLC Scan Cycle', val: `${selectedAsset.telemetry.plcCycleTime.toFixed(1)} ms`, warn: selectedAsset.telemetry.plcCycleTime > 30 }
              ].map((m, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg border text-left font-mono ${
                    m.warn
                      ? 'bg-rose-950/40 border-rose-500/50 text-rose-300 animate-pulse'
                      : 'bg-slate-950/80 border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 mb-1">{m.label}</div>
                  <div className="text-sm font-bold truncate">{m.val}</div>
                  <div className="text-[9px] text-slate-500 mt-1">Simulated</div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Safe Scenario Injection Bar */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
            <div className="text-xs font-mono font-bold text-slate-200 mb-2 flex items-center space-x-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>TEST ENGINE • TRIGGER PREDEFINED SAFE ANOMALY SCENARIO</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {scenarios.slice(0, 4).map(scen => (
                <button
                  key={scen.id}
                  onClick={() => startScenario(scen)}
                  className="p-2 text-left rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono transition-colors"
                >
                  <div className="text-cyan-400 font-bold truncate">{scen.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{scen.difficulty} • {scen.category}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CALIBRATION & THRESHOLDS */}
      {activeTab === 'THRESHOLDS' && (
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 space-y-4">
          <div className="border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold font-mono text-slate-100">Configurable Anomaly Detection Thresholds</h3>
            <p className="text-xs text-slate-400">
              Tune mathematical tolerance limits and warning boundaries evaluated by the Detection Engine.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rules.map(rule => (
              <div
                key={rule.id}
                className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-2 font-mono text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-400">{rule.code}: {rule.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {rule.type}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{rule.description}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-300 text-xs">Current Threshold:</span>
                  <span className="font-bold text-slate-100">{rule.thresholdValue}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={rule.thresholdValue > 500 ? 10000 : 150}
                  value={rule.thresholdValue}
                  onChange={(e) => updateRuleThreshold(rule.id, Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: RAW TELEMETRY STREAM TABLE */}
      {activeTab === 'RAW_STREAM' && (
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 overflow-x-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
            <span className="text-xs font-mono font-bold text-slate-100">
              SIMULATED SCADA PROTOCOL TELEMETRY LOG (MODBUS / OPC-UA / DNP3)
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Sampling Rate: 1.0s • Deterministic Model
            </span>
          </div>

          <table className="w-full text-left font-mono text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2 pr-3">Asset ID</th>
                <th className="py-2 pr-3">Level</th>
                <th className="py-2 pr-3">Pressure</th>
                <th className="py-2 pr-3">Flow Rate</th>
                <th className="py-2 pr-3">Vibration</th>
                <th className="py-2 pr-3">Shaft RPM</th>
                <th className="py-2 pr-3">Temp</th>
                <th className="py-2 pr-3">Packet Rate</th>
                <th className="py-2 pr-3">Risk</th>
                <th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {assets.map(a => (
                <tr key={a.id} className="border-b border-slate-800/50 hover:bg-slate-900/40">
                  <td className="py-2 pr-3 font-bold text-cyan-400">{a.id}</td>
                  <td className="py-2 pr-3 text-slate-400">{a.purdueLevel.split('_')[0]}</td>
                  <td className="py-2 pr-3">{a.telemetry.pressure.toFixed(1)} PSI</td>
                  <td className="py-2 pr-3">{a.telemetry.flowRate.toFixed(1)} GPM</td>
                  <td className="py-2 pr-3">{a.telemetry.vibration.toFixed(2)} mm/s</td>
                  <td className="py-2 pr-3">{a.telemetry.speed} RPM</td>
                  <td className="py-2 pr-3">{a.telemetry.temperature.toFixed(1)} °C</td>
                  <td className="py-2 pr-3">{a.telemetry.networkPacketRate} pps</td>
                  <td className="py-2 pr-3 font-bold text-purple-400">{a.riskScore}/100</td>
                  <td className="py-2 pr-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        a.status === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-400'
                          : a.status === 'WARNING'
                          ? 'bg-amber-500/20 text-amber-400'
                          : a.status === 'ISOLATED'
                          ? 'bg-indigo-500/20 text-indigo-400'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
