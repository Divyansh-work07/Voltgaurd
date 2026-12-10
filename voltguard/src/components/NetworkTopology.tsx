import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { IndustrialAsset, PurdueLevel } from '../types';
import { Shield, Lock, AlertTriangle, CheckCircle, Wifi, Server, Cpu } from 'lucide-react';

interface TopologyNode {
  id: string;
  name: string;
  level: PurdueLevel;
  x: number;
  y: number;
  icon: string;
}

const NODES: TopologyNode[] = [
  // L2 Supervisory
  { id: 'SWITCH_OT_01', name: 'Stratix Switch', level: 'L2_SUPERVISORY', x: 400, y: 70, icon: 'Server' },
  { id: 'HMI_OPERATOR_01', name: 'SCADA HMI', level: 'L2_SUPERVISORY', x: 220, y: 70, icon: 'Monitor' },

  // L1 Control
  { id: 'PLC_CORE_01', name: 'Siemens PLC 01', level: 'L1_CONTROL', x: 280, y: 190, icon: 'Cpu' },
  { id: 'PLC_SAFETY_02', name: 'Triconex SIS', level: 'L1_CONTROL', x: 520, y: 190, icon: 'Shield' },

  // L0 Process
  { id: 'PUMP_01', name: 'Feed Pump 01', level: 'L0_PROCESS', x: 140, y: 320, icon: 'Activity' },
  { id: 'PUMP_02', name: 'Booster Pump 02', level: 'L0_PROCESS', x: 270, y: 320, icon: 'Activity' },
  { id: 'TANK_101', name: 'Vessel Tank 101', level: 'L0_PROCESS', x: 400, y: 320, icon: 'Layers' },
  { id: 'VALVE_201', name: 'Control Valve', level: 'L0_PROCESS', x: 530, y: 320, icon: 'Sliders' },
  { id: 'VALVE_202', name: 'Relief Valve', level: 'L0_PROCESS', x: 660, y: 320, icon: 'Sliders' },
  { id: 'TURBINE_01', name: 'Steam Turbine', level: 'L0_PROCESS', x: 790, y: 320, icon: 'Zap' }
];

const LINKS: [string, string, string][] = [
  ['SWITCH_OT_01', 'HMI_OPERATOR_01', 'Ethernet/IP (1 Gbps)'],
  ['SWITCH_OT_01', 'PLC_CORE_01', 'Modbus TCP Port 502'],
  ['SWITCH_OT_01', 'PLC_SAFETY_02', 'SafetyNet Fieldbus'],
  ['PLC_CORE_01', 'PUMP_01', '4-20mA / VFD Control'],
  ['PLC_CORE_01', 'PUMP_02', 'Hardwired Interlock'],
  ['PLC_CORE_01', 'TANK_101', 'Modbus RTU Float Loop'],
  ['PLC_CORE_01', 'VALVE_201', 'HART Smart Positioner'],
  ['PLC_SAFETY_02', 'VALVE_202', 'TMR Tripped Solenoid'],
  ['PLC_SAFETY_02', 'TURBINE_01', 'Turbine Overspeed Trip']
];

export const NetworkTopology: React.FC = () => {
  const { assets, selectedAssetId, selectAsset, playSound } = useSimulation();
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const getNodePos = (id: string) => {
    const n = NODES.find(x => x.id === id);
    return n ? { x: n.x, y: n.y } : { x: 0, y: 0 };
  };

  return (
    <div className="w-full bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
            PURDUE ENTERPRISE REFERENCE ARCHITECTURE (PERA)
          </div>
          <h3 className="text-base font-bold text-slate-100">OT Network Topology & Protocol Matrix</h3>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span>Nominal</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span>Threat Active</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span>Isolated</span>
          </div>
        </div>
      </div>

      <div className="relative min-w-[850px] h-[390px] border border-slate-800/80 rounded-lg bg-slate-900/40 p-2">
        {/* Layer Zone Band Labels */}
        <div className="absolute left-2 top-3 text-[10px] font-mono tracking-wider text-slate-500 font-bold uppercase">
          [ Layer 2: Supervisory Control & HMIs ]
        </div>
        <div className="absolute left-2 top-[140px] text-[10px] font-mono tracking-wider text-slate-500 font-bold uppercase">
          [ Layer 1: Basic Control & Safety Systems (PLCs / SIS) ]
        </div>
        <div className="absolute left-2 top-[270px] text-[10px] font-mono tracking-wider text-slate-500 font-bold uppercase">
          [ Layer 0: Physical Field Actuation & Fluid Instrumentation ]
        </div>

        {/* Horizontal Layer dividers */}
        <div className="absolute left-0 right-0 top-[125px] border-b border-dashed border-slate-800" />
        <div className="absolute left-0 right-0 top-[255px] border-b border-dashed border-slate-800" />

        <svg viewBox="0 0 880 370" className="w-full h-full select-none">
          {/* Connecting Links */}
          {LINKS.map(([sourceId, targetId, proto], idx) => {
            const p1 = getNodePos(sourceId);
            const p2 = getNodePos(targetId);
            const sourceAsset = assets.find(a => a.id === sourceId);
            const targetAsset = assets.find(a => a.id === targetId);
            const isSuspicious = (sourceAsset?.status === 'CRITICAL' || targetAsset?.status === 'CRITICAL');
            const isIsolated = (sourceAsset?.isIsolated || targetAsset?.isIsolated);

            return (
              <g key={idx}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isIsolated ? '#475569' : isSuspicious ? '#ff0055' : '#00f2fe'}
                  strokeWidth={isSuspicious ? '2' : '1.5'}
                  strokeDasharray={isIsolated ? '4 4' : isSuspicious ? '6 3' : 'none'}
                  strokeOpacity={isIsolated ? 0.3 : 0.6}
                />
                {/* Protocol Pill Label in middle */}
                <rect
                  x={(p1.x + p2.x) / 2 - 40}
                  y={(p1.y + p2.y) / 2 - 7}
                  width="80"
                  height="14"
                  rx="3"
                  fill="#090d16"
                  stroke="#1e293b"
                  strokeWidth="0.5"
                />
                <text
                  x={(p1.x + p2.x) / 2}
                  y={(p1.y + p2.y) / 2 + 3}
                  fill="#94a3b8"
                  fontSize="8"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {proto.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {NODES.map(node => {
            const asset = assets.find(a => a.id === node.id);
            const isSelected = selectedAssetId === node.id;
            const isCritical = asset?.status === 'CRITICAL';
            const isWarning = asset?.status === 'WARNING';
            const isIsolated = asset?.isIsolated;

            const fillColor = isCritical
              ? '#ff0055'
              : isWarning
              ? '#ffaa00'
              : isIsolated
              ? '#6366f1'
              : '#00f2fe';

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className="cursor-pointer transition-transform duration-200 hover:scale-110"
                onClick={() => {
                  selectAsset(node.id);
                  playSound('click');
                }}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {/* Halo if selected or critical */}
                {(isSelected || isCritical) && (
                  <circle
                    r="26"
                    fill="none"
                    stroke={fillColor}
                    strokeWidth="2"
                    strokeDasharray="4 2"
                    className="animate-spin"
                    style={{ animationDuration: '6s' }}
                  />
                )}

                {/* Node Box */}
                <rect
                  x="-45"
                  y="-20"
                  width="90"
                  height="40"
                  rx="6"
                  fill="#0c1322"
                  stroke={isSelected ? '#00f2fe' : fillColor}
                  strokeWidth={isSelected ? '2' : '1.5'}
                  filter="drop-shadow(0px 2px 8px rgba(0,0,0,0.6))"
                />

                {/* Node Status Dot */}
                <circle
                  cx="-32"
                  cy="0"
                  r="4"
                  fill={fillColor}
                />

                {/* Node Text */}
                <text
                  x="-20"
                  y="-4"
                  fill="#f1f5f9"
                  fontSize="9.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {node.id.length > 11 ? `${node.id.slice(0, 10)}..` : node.id}
                </text>
                <text
                  x="-20"
                  y="8"
                  fill="#94a3b8"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  {asset ? `${asset.ipAddress}` : 'Unlinked'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 text-xs font-mono text-slate-400 flex items-center justify-between">
        <span>Click any node to focus 3D camera and inspect live register telemetry</span>
        <span className="text-cyan-400">Total Nodes: {NODES.length} • Active Links: {LINKS.length}</span>
      </div>
    </div>
  );
};
