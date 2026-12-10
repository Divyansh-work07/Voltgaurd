import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { NetworkTopology } from '../components/NetworkTopology';
import { IndustrialAsset, AssetType, PurdueLevel, AssetStatus } from '../types';
import {
  Layers,
  Search,
  Filter,
  Shield,
  Lock,
  Cpu,
  Server,
  Activity,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  ExternalLink
} from 'lucide-react';

export const AssetExplorer: React.FC = () => {
  const {
    assets,
    selectedAssetId,
    selectAsset,
    isolateAssetSimulation,
    blockAssetCommands,
    playSound
  } = useSimulation();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'id' | 'health' | 'riskScore'>('riskScore');
  const [sortAsc, setSortAsc] = useState(false);

  const filteredAssets = assets
    .filter(a => {
      const matchesSearch =
        a.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.ipAddress.includes(searchQuery) ||
        a.zone.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'ALL' || a.type === filterType;
      const matchesLevel = filterLevel === 'ALL' || a.purdueLevel === filterLevel;
      return matchesSearch && matchesType && matchesLevel;
    })
    .sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (typeof valA === 'string') {
        return sortAsc
          ? (valA as string).localeCompare(valB as string)
          : (valB as string).localeCompare(valA as string);
      }
      return sortAsc ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });

  const selectedAsset = assets.find(a => a.id === selectedAssetId) || assets[0];

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-3">
        <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
          OT ASSET REGISTRY & PURDUE MODEL ARCHITECTURE
        </div>
        <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2">
          <span>Industrial Asset Explorer & Topology Matrix</span>
        </h2>
      </div>

      {/* Network Topology Map Component */}
      <NetworkTopology />

      {/* Inventory Search & Filters */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ID, name, IP, MAC, or Zone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Filter Type */}
          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="text-slate-400">Purdue Level:</span>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Levels</option>
              <option value="L0_PROCESS">L0 Process</option>
              <option value="L1_CONTROL">L1 Control</option>
              <option value="L2_SUPERVISORY">L2 Supervisory</option>
            </select>
          </div>

          {/* Sort Buttons */}
          <div className="flex items-center space-x-1 text-xs font-mono">
            <button
              onClick={() => {
                setSortField('riskScore');
                setSortAsc(!sortAsc);
                playSound('click');
              }}
              className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded hover:border-cyan-500/40 text-slate-300 flex items-center space-x-1"
            >
              <ArrowUpDown className="w-3 h-3 text-cyan-400" />
              <span>Risk {sortField === 'riskScore' ? (sortAsc ? '↑' : '↓') : ''}</span>
            </button>
            <button
              onClick={() => {
                setSortField('health');
                setSortAsc(!sortAsc);
                playSound('click');
              }}
              className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded hover:border-cyan-500/40 text-slate-300 flex items-center space-x-1"
            >
              <ArrowUpDown className="w-3 h-3 text-cyan-400" />
              <span>Health {sortField === 'health' ? (sortAsc ? '↑' : '↓') : ''}</span>
            </button>
          </div>
        </div>

        {/* Assets Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2.5 pr-3">Asset ID / Name</th>
                <th className="py-2.5 pr-3">Purdue Zone</th>
                <th className="py-2.5 pr-3">IP / MAC</th>
                <th className="py-2.5 pr-3">Health</th>
                <th className="py-2.5 pr-3">Risk (Cyber/Phys)</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Defense Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.map(asset => {
                const isSelected = selectedAssetId === asset.id;
                return (
                  <tr
                    key={asset.id}
                    onClick={() => {
                      selectAsset(asset.id);
                      playSound('click');
                    }}
                    className={`border-b border-slate-800/60 cursor-pointer transition-colors ${
                      isSelected ? 'bg-cyan-500/10' : 'hover:bg-slate-900/40'
                    }`}
                  >
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-slate-100 flex items-center space-x-1.5">
                        <span className="text-cyan-400">{asset.id}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{asset.name}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="text-slate-300 font-bold">{asset.purdueLevel.replace('_', ' ')}</span>
                      <div className="text-[10px] text-slate-400">{asset.zone}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="text-cyan-400">{asset.ipAddress}</div>
                      <div className="text-[10px] text-slate-400">{asset.macAddress}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${asset.health}%` }}
                            className={`h-full ${
                              asset.health < 60 ? 'bg-rose-500' : asset.health < 85 ? 'bg-amber-400' : 'bg-emerald-400'
                            }`}
                          />
                        </div>
                        <span className="font-bold">{asset.health}%</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="font-bold text-purple-400">{asset.riskScore}/100</span>
                      <div className="text-[10px] text-slate-400">
                        C: {asset.cyberRisk}% | P: {asset.physicsRisk}%
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          asset.status === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                            : asset.status === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : asset.status === 'ISOLATED'
                            ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        }`}
                      >
                        {asset.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right space-x-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          isolateAssetSimulation(asset.id, !asset.isIsolated);
                        }}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${
                          asset.isIsolated
                            ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-600/50'
                            : 'bg-rose-600/20 text-rose-300 border border-rose-500/40 hover:bg-rose-600/40'
                        }`}
                      >
                        {asset.isIsolated ? 'Restore' : 'Isolate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
