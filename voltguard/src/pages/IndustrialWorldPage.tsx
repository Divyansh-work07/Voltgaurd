import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { ThreeFacility } from '../components/ThreeFacility';
import { TelemetryChart } from '../components/TelemetryChart';
import {
  Shield,
  Layers,
  Activity,
  Cpu,
  Lock,
  Radio,
  Sliders,
  CheckCircle2,
  AlertOctagon
} from 'lucide-react';

export const IndustrialWorldPage: React.FC = () => {
  const {
    assets,
    selectedAsset,
    selectedAssetId,
    selectAsset,
    isolateAssetSimulation,
    blockAssetCommands,
    playSound
  } = useSimulation();

  return (
    <div className="space-y-4 pb-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
            SYNCHRONOUS DIGITAL TWIN
          </div>
          <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2">
            <span>Interactive 3D Industrial Facility</span>
          </h2>
        </div>

        {/* Status count */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
            WebGL 2.0 Hardware Accelerated
          </span>
          <span className="px-2 py-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            10 Nodes Synchronized
          </span>
        </div>
      </div>

      {/* Main 3D Container */}
      <div className="w-full">
        <ThreeFacility height="580px" />
      </div>

      {/* Selected Asset Detailed Diagnostics Grid */}
      {selectedAsset && (
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-4">
            <div>
              <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                ASSET TELEMETRY & HARDWARE MATRIX
              </div>
              <h3 className="text-lg font-bold font-mono text-slate-100">
                {selectedAsset.name} ({selectedAsset.id})
              </h3>
            </div>

            {/* Simulated Active Defense Controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => isolateAssetSimulation(selectedAsset.id, !selectedAsset.isIsolated)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center space-x-1.5 ${
                  selectedAsset.isIsolated
                    ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50'
                    : 'bg-rose-600/30 text-rose-300 border border-rose-500/50 hover:bg-rose-600/40'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{selectedAsset.isIsolated ? 'Restore Network' : 'Quarantine Asset (Isolate)'}</span>
              </button>

              <button
                onClick={() => blockAssetCommands(selectedAsset.id, !selectedAsset.commandsBlocked)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center space-x-1.5 ${
                  selectedAsset.commandsBlocked
                    ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/50'
                    : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{selectedAsset.commandsBlocked ? 'Commands Blocked' : 'Block Remote Writes'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Asset Specs & Network Identity */}
            <div className="bg-slate-900/60 p-3.5 rounded-lg border border-slate-800 text-xs font-mono space-y-2">
              <div className="text-slate-400 font-bold border-b border-slate-800 pb-1 text-[11px]">
                IDENTIFICATION & SPECIFICATIONS
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Purdue Level:</span>
                <span className="text-slate-200 font-bold">{selectedAsset.purdueLevel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Operational Zone:</span>
                <span className="text-slate-200">{selectedAsset.zone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">IP Address:</span>
                <span className="text-cyan-400">{selectedAsset.ipAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hardware MAC:</span>
                <span className="text-slate-300">{selectedAsset.macAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Firmware Build:</span>
                <span className="text-purple-400">{selectedAsset.firmwareVersion}</span>
              </div>
              <div className="pt-2 text-[11px] text-slate-400 leading-relaxed">
                {selectedAsset.description}
              </div>
            </div>

            {/* Live Chart for This Asset */}
            <div className="lg:col-span-2">
              <TelemetryChart
                data={selectedAsset.telemetryHistory}
                assetName={selectedAsset.name}
                height={200}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
