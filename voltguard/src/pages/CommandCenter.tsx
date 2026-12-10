import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { ThreeFacility } from '../components/ThreeFacility';
import { TelemetryChart } from '../components/TelemetryChart';
import {
  ShieldAlert,
  ShieldCheck,
  Activity,
  Zap,
  Server,
  Layers,
  CheckCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Target,
  ArrowRight,
  TrendingUp,
  Cpu
} from 'lucide-react';

interface CommandCenterProps {
  onNavigate: (module: any) => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({ onNavigate }) => {
  const {
    assets,
    selectedAsset,
    selectedAssetId,
    selectAsset,
    overallRiskScore,
    cyberRisk,
    physicsRisk,
    events,
    incidents,
    activeScenario,
    startScenario,
    resetScenario,
    scenarios,
    scenarioElapsed,
    playSound
  } = useSimulation();

  const healthyCount = assets.filter(a => a.status === 'HEALTHY').length;
  const warningCount = assets.filter(a => a.status === 'WARNING').length;
  const criticalCount = assets.filter(a => a.status === 'CRITICAL').length;
  const isolatedCount = assets.filter(a => a.status === 'ISOLATED').length;

  return (
    <div className="space-y-4 pb-8">
      {/* Top Objective & System Status Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Mission Objective Card */}
        <div className="lg:col-span-3 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/30 rounded-xl p-4 relative overflow-hidden backdrop-blur-md shadow-lg">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-start justify-between relative z-10">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                <Target className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span>ACTIVE MONITORING DIRECTIVE • SECTOR DELTA-9</span>
              </div>
              <h2 className="text-xl font-bold font-mono text-slate-100">
                {activeScenario
                  ? `DEFENSE ENGAGEMENT: ${activeScenario.name}`
                  : 'ROUTINE SURVEILLANCE & BASELINE CALIBRATION'}
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                {activeScenario
                  ? activeScenario.description
                  : 'Monitor Purdue Layer 0/1 sensor cross-validation streams. Ensure continuous thermodynamic balance between centrifugal feed pumps and chemical pressure vessel TANK_101.'}
              </p>
            </div>

            {/* Quick Action Button */}
            <div className="flex flex-col sm:flex-row gap-2">
              {!activeScenario ? (
                <button
                  onClick={() => {
                    const s = scenarios.find(x => x.id === 'scen-02');
                    if (s) startScenario(s);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold transition-all flex items-center space-x-1.5 shadow-[0_0_15px_rgba(0,242,254,0.4)]"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Launch Safe Attack Sim</span>
                </button>
              ) : (
                <button
                  onClick={resetScenario}
                  className="px-3.5 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 text-rose-300 font-mono text-xs font-bold transition-all flex items-center space-x-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Attack Scenario</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div>
              <span className="text-slate-400 text-[10px] block">TOTAL ICS NODES</span>
              <span className="text-slate-100 font-bold text-sm">{assets.length} Assets Monitored</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">NODE HEALTH RATIO</span>
              <span className="text-emerald-400 font-bold text-sm">
                {healthyCount}/{assets.length} Online Nominal
              </span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">OPEN INCIDENTS</span>
              <span className={`font-bold text-sm ${incidents.length > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
                {incidents.filter(i => i.status !== 'RESOLVED').length} Active
              </span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">IDS DETECTION RULES</span>
              <span className="text-cyan-400 font-bold text-sm">12 Heuristics Active</span>
            </div>
          </div>
        </div>

        {/* Overall Security Score Radial Card */}
        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4 backdrop-blur-md shadow-lg flex flex-col items-center justify-center text-center">
          <div className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold mb-2">
            OVERALL DEFENSE SCORE
          </div>

          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* SVG Ring */}
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="46"
                className="text-slate-800"
                strokeWidth="8"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="56"
                cy="56"
                r="46"
                strokeWidth="8"
                strokeDasharray={289}
                strokeDashoffset={289 - (289 * (100 - overallRiskScore)) / 100}
                strokeLinecap="round"
                stroke={overallRiskScore > 70 ? '#ff0055' : overallRiskScore > 35 ? '#ffaa00' : '#00f2fe'}
                fill="transparent"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-bold font-mono text-slate-100">{100 - overallRiskScore}</span>
              <span className="text-[9px] font-mono text-slate-400">/ 100 PTS</span>
            </div>
          </div>

          <div className="mt-2 text-xs font-mono">
            <span className="text-purple-400 font-bold">Cyber: {cyberRisk}%</span>
            <span className="text-slate-500 mx-1.5">•</span>
            <span className="text-cyan-400 font-bold">Physics: {physicsRisk}%</span>
          </div>
        </div>
      </div>

      {/* Main 3D Facility & Right Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 3D Viewport */}
        <div className="lg:col-span-2">
          <ThreeFacility height="480px" />
        </div>

        {/* Selected Asset Tactical Telemetry & Events */}
        <div className="space-y-4 flex flex-col">
          {/* Real-time Telemetry Trend Chart */}
          {selectedAsset ? (
            <TelemetryChart
              data={selectedAsset.telemetryHistory}
              assetName={selectedAsset.name}
              height={190}
            />
          ) : (
            <div className="p-8 text-center bg-slate-950/80 border border-slate-800 rounded-xl text-slate-400 text-xs font-mono">
              Select any asset in 3D or list to view live telemetry graph
            </div>
          )}

          {/* Recent Security Anomaly Events Feed */}
          <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-3.5 backdrop-blur-md shadow-lg flex-1 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
              <div className="flex items-center space-x-1.5 text-xs font-mono font-bold text-slate-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>IDS ANOMALY EVENT LOG</span>
              </div>
              <button
                onClick={() => onNavigate('incident-response')}
                className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
              >
                <span>View Incidents</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto max-h-48 pr-1 font-mono text-xs">
              {events.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-[11px]">
                  No anomalies detected. Continuous cross-validation active.
                </div>
              ) : (
                events.slice(0, 5).map(evt => (
                  <div
                    key={evt.id}
                    onClick={() => selectAsset(evt.assetId)}
                    className="p-2 rounded bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between text-[10px] mb-1">
                      <span className="font-bold text-cyan-400">{evt.ruleCode}</span>
                      <span
                        className={`px-1 rounded text-[9px] font-bold ${
                          evt.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {evt.severity}
                      </span>
                    </div>
                    <div className="text-slate-200 text-[11px] truncate">{evt.ruleName}</div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">{evt.details}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Asset Status Carousel / Grid */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
              FIELD ASSET INVENTORY & INTEGRITY
            </div>
            <h3 className="text-base font-bold text-slate-100 font-mono">Purdue L0/L1 Operational Assets</h3>
          </div>
          <button
            onClick={() => onNavigate('asset-explorer')}
            className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
          >
            <span>Full Explorer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {assets.map(asset => {
            const isSelected = selectedAssetId === asset.id;
            return (
              <div
                key={asset.id}
                onClick={() => {
                  selectAsset(asset.id);
                  playSound('click');
                }}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_12px_rgba(0,242,254,0.25)]'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                  <span>{asset.purdueLevel.split('_')[0]}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      asset.status === 'CRITICAL'
                        ? 'bg-rose-500 animate-ping'
                        : asset.status === 'WARNING'
                        ? 'bg-amber-400'
                        : asset.status === 'ISOLATED'
                        ? 'bg-indigo-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div className="font-mono font-bold text-xs text-slate-100 truncate">{asset.id}</div>
                <div className="text-[10px] text-slate-400 truncate">{asset.type}</div>
                <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">Health</span>
                  <span
                    className={`font-bold ${
                      asset.health < 60 ? 'text-rose-400' : asset.health < 85 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {asset.health}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
