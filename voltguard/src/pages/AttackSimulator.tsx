import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { AttackScenario } from '../types';
import {
  Swords,
  Play,
  RotateCcw,
  Clock,
  Shield,
  Activity,
  AlertTriangle,
  Zap,
  CheckCircle2,
  Lock,
  ArrowRight
} from 'lucide-react';

export const AttackSimulator: React.FC = () => {
  const {
    scenarios,
    activeScenario,
    scenarioElapsed,
    startScenario,
    resetScenario,
    isolateAssetSimulation,
    playSound
  } = useSimulation();

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-3">
        <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
          DEFENSIVE TRAINING ENVIRONMENT • SAFE CYBER-PHYSICAL INJECTION
        </div>
        <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2">
          <span>Industrial ICS Attack Simulator</span>
        </h2>
        <p className="text-xs text-slate-400 max-w-3xl mt-1">
          Execute controlled, safe adversarial scenarios against the simulation engine. Observe live telemetry divergence,
          trigger IDS correlation rules, and practice incident containment without risk to physical infrastructure.
        </p>
      </div>

      {/* Active Scenario HUD if running */}
      {activeScenario && (
        <div className="bg-gradient-to-r from-rose-950/40 via-slate-950 to-purple-950/30 border border-rose-500/50 rounded-xl p-4 backdrop-blur-md shadow-[0_0_25px_rgba(255,0,85,0.15)] font-mono text-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-500/30 pb-2">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="font-bold text-rose-300 text-sm">ENGAGED SCENARIO: {activeScenario.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">
                {activeScenario.difficulty}
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-rose-400" />
                <span>Elapsed: {scenarioElapsed.toFixed(0)}s / {activeScenario.durationSeconds}s</span>
              </div>
              <button
                onClick={resetScenario}
                className="px-3 py-1 rounded bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/50 text-rose-200 transition-colors flex items-center space-x-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Simulation</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Targeted ICS Node</div>
              <div className="text-slate-100 font-bold mt-0.5">{activeScenario.targetAssetName}</div>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Attack Category</div>
              <div className="text-purple-400 font-bold mt-0.5">{activeScenario.category}</div>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Recommended Mitigation</div>
              <div className="text-emerald-400 truncate mt-0.5">{activeScenario.mitigationGuidance}</div>
            </div>
          </div>

          {/* Timeline Sequence */}
          <div className="pt-2">
            <div className="text-[10px] text-slate-400 uppercase font-bold mb-2">Simulated Attack Timeline</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {activeScenario.timeline.map((item, idx) => {
                const isActive = scenarioElapsed >= item.timeSec;
                return (
                  <div
                    key={idx}
                    className={`p-2 rounded border transition-colors ${
                      isActive
                        ? 'bg-rose-950/30 border-rose-500/50 text-rose-200'
                        : 'bg-slate-900/30 border-slate-800/60 text-slate-500'
                    }`}
                  >
                    <div className="flex justify-between text-[10px] font-bold">
                      <span>T+{item.timeSec}s: {item.title}</span>
                      <span>{item.stage}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Countermeasure Deploy Button */}
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => {
                isolateAssetSimulation(activeScenario.targetAssetId, true);
                playSound('contain');
              }}
              className="px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-300 font-bold flex items-center space-x-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            >
              <Shield className="w-4 h-4" />
              <span>Deploy Playbook: Isolate {activeScenario.targetAssetId}</span>
            </button>
          </div>
        </div>
      )}

      {/* Scenario Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {scenarios.map(scen => {
          const isSelected = activeScenario?.id === scen.id;
          return (
            <div
              key={scen.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all duration-200 font-mono text-xs ${
                isSelected
                  ? 'bg-gradient-to-b from-rose-950/40 to-slate-950 border-rose-500 shadow-[0_0_20px_rgba(255,0,85,0.2)]'
                  : 'bg-slate-950/80 border-slate-800 hover:border-cyan-500/40 hover:bg-slate-900/60'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-cyan-400 font-bold">{scen.category}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      scen.difficulty === 'EXTREME'
                        ? 'bg-rose-500/20 text-rose-400'
                        : scen.difficulty === 'HARD'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {scen.difficulty}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-100">{scen.name}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3">
                  {scen.description}
                </p>

                <div className="pt-2 border-t border-slate-800/80 space-y-1 text-[10px]">
                  <div className="flex justify-between text-slate-400">
                    <span>Target Node:</span>
                    <span className="text-slate-200 font-bold">{scen.targetAssetId}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Duration:</span>
                    <span className="text-slate-200">{scen.durationSeconds}s</span>
                  </div>
                </div>
              </div>

              {/* Start / Switch Button */}
              <div className="pt-4">
                <button
                  onClick={() => startScenario(scen)}
                  className={`w-full py-2 rounded-lg font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 ${
                    isSelected
                      ? 'bg-rose-500 text-black shadow-[0_0_15px_rgba(255,0,85,0.5)]'
                      : 'bg-slate-900 hover:bg-cyan-500 hover:text-black text-cyan-300 border border-cyan-500/40'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isSelected ? 'Scenario Running' : 'Execute Scenario'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
