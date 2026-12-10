import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import {
  ShieldAlert,
  Terminal,
  Crosshair,
  Lock,
  Cpu,
  Zap,
  ExternalLink,
  Flame,
  Search,
  CheckCircle2
} from 'lucide-react';

interface ThreatActor {
  id: string;
  name: string;
  alias: string;
  origin: string;
  targetSectors: string[];
  signatureTools: string[];
  associatedTechniques: string[];
  description: string;
  severity: 'CRITICAL' | 'HIGH';
}

const THREAT_ACTORS: ThreatActor[] = [
  {
    id: 'TA-01',
    name: 'Sandworm Team',
    alias: 'ELECTRUM / Industroyer2 / TeleBots',
    origin: 'State-Sponsored Actor',
    targetSectors: ['Electric Grid', 'Water Treatment', 'SCADA Substations'],
    signatureTools: ['Industroyer (CrashOverride)', 'Industroyer2', 'CaddyWiper'],
    associatedTechniques: ['IEC 60870-5-104 Telecontrol', 'IEC 61850 MMS', 'OPC DA Setpoint Tampering'],
    description: 'Adversary responsible for the 2015/2016 Ukrainian power grid outages. Directly weaponizes operational technology protocols to force open electrical circuit breakers and disable safety relays.',
    severity: 'CRITICAL'
  },
  {
    id: 'TA-02',
    name: 'Volt Typhoon',
    alias: 'Vanguard Panda / BRONZE SILHOUETTE',
    origin: 'State-Sponsored Actor',
    targetSectors: ['Critical Water Infrastructure', 'Electric Utilities', 'Port SCADA'],
    signatureTools: ['Living-off-the-Land (LotL)', 'Fast Reverse Proxy (FRP)', 'SOHO Router Botnets'],
    associatedTechniques: ['Valid Accounts (T0859)', 'Remote Services (T0886)', 'Living off the Land'],
    description: 'Specializes in stealthy pre-positioning within critical infrastructure OT environments. Avoids malware in favor of built-in administrative tools to evade signature-based detection.',
    severity: 'CRITICAL'
  },
  {
    id: 'TA-03',
    name: 'DragonFly 2.0',
    alias: 'Berserk Bear / Crouching Yeti',
    origin: 'State-Sponsored Actor',
    targetSectors: ['Nuclear Facilities', 'Turbine Cogeneration', 'Oil & Gas'],
    signatureTools: ['Havex ICS Trojan', 'Karagany', 'Watering Hole Attacks'],
    associatedTechniques: ['Supply Chain Compromise', 'OPC Server Enumeration', 'HMI Screen Capture'],
    description: 'Conducts strategic reconnaissance of industrial control environments, collecting turbine telemetry, piping and instrumentation diagrams (P&IDs), and PLC configurations.',
    severity: 'HIGH'
  },
  {
    id: 'TA-04',
    name: 'Olympic Games Group',
    alias: 'Stuxnet Operators',
    origin: 'State-Sponsored Program',
    targetSectors: ['Uranium Enrichment', 'High-Speed Centrifuges', 'Nuclear SCADA'],
    signatureTools: ['Stuxnet Rootkit', 'Siemens Step7 DLL Hijack', 'Zero-Days'],
    associatedTechniques: ['Modify Controller Tasking (T0821)', 'Denial of View (T0815)', 'Resonance Frequency Burst'],
    description: 'Pioneered cyber-physical sabotage by covertly altering variable frequency drive speeds to mechanical resonance destruction while feeding fake normal telemetry to human operators.',
    severity: 'CRITICAL'
  }
];

const MITRE_ICS_TECHNIQUES = [
  {
    tactic: 'Initial Access',
    id: 'T0886',
    name: 'Remote Services (VPN/RDP)',
    desc: 'Adversary leverages compromised remote management tunnels to bridge Purdue L3 to L2 SCADA.'
  },
  {
    tactic: 'Execution',
    id: 'T0807',
    name: 'Command-Line Interface',
    desc: 'Executing scripts on HMI supervisory consoles to issue batch Modbus writes.'
  },
  {
    tactic: 'Persistence',
    id: 'T0839',
    name: 'Module Firmware Modification',
    desc: 'Overwriting PLC microcode or ladder logic with unauthorized backdoor payload.'
  },
  {
    tactic: 'Evasion & Inhibit',
    id: 'T0815',
    name: 'Denial of View / FDI',
    desc: 'Spoofing analog 4-20mA sensor loops to report nominal state during active runaway failure.'
  },
  {
    tactic: 'Impair Process',
    id: 'T0836',
    name: 'Modify Parameter / Overpressure',
    desc: 'Overriding maximum vessel pressure limits and pump speed safety setpoints.'
  },
  {
    tactic: 'Process Impact',
    id: 'T0828',
    name: 'Loss of Safety Protection',
    desc: 'Disabling Triconex SIS safety instrumented trips to permit physical equipment destruction.'
  }
];

export const ThreatIntelligence: React.FC = () => {
  const [selectedActor, setSelectedActor] = useState<ThreatActor>(THREAT_ACTORS[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredActors = THREAT_ACTORS.filter(a =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.alias.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-3">
        <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
          OT CYBER THREAT MATRIX & MITRE ATT&CK FOR ICS
        </div>
        <h2 className="text-xl font-bold font-mono text-slate-100">
          Industrial Threat Intelligence & Adversary Profiling
        </h2>
      </div>

      {/* MITRE ATT&CK for ICS Matrix Grid */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg">
        <div className="text-xs font-mono font-bold text-slate-100 mb-3 flex items-center space-x-2">
          <Crosshair className="w-4 h-4 text-cyan-400" />
          <span>MITRE ATT&CK® FOR INDUSTRIAL CONTROL SYSTEMS (ICS) MAPPING</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          {MITRE_ICS_TECHNIQUES.map(tech => (
            <div
              key={tech.id}
              className="p-2.5 rounded bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition-colors font-mono text-xs flex flex-col justify-between"
            >
              <div>
                <div className="text-[10px] text-cyan-400 font-bold uppercase">{tech.tactic}</div>
                <div className="text-[11px] font-bold text-slate-200 mt-0.5">{tech.name}</div>
                <div className="text-[9px] text-purple-400 font-semibold">{tech.id}</div>
              </div>
              <div className="text-[10px] text-slate-400 mt-2 leading-relaxed border-t border-slate-800 pt-1.5">
                {tech.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Threat Actor Profiles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Threat Actor List */}
        <div className="space-y-2">
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search threat actors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {filteredActors.map(actor => (
            <div
              key={actor.id}
              onClick={() => setSelectedActor(actor)}
              className={`p-3 rounded-lg border text-left font-mono cursor-pointer transition-colors ${
                selectedActor.id === actor.id
                  ? 'bg-purple-950/40 border-purple-500 shadow-[0_0_12px_rgba(157,78,221,0.2)]'
                  : 'bg-slate-950/80 border-slate-800 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-slate-100">{actor.name}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">
                  {actor.severity}
                </span>
              </div>
              <div className="text-[10px] text-purple-400 truncate">{actor.alias}</div>
              <div className="text-[10px] text-slate-400 truncate mt-1">{actor.origin}</div>
            </div>
          ))}
        </div>

        {/* Selected Actor Detail Dossier */}
        <div className="lg:col-span-2 bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-4 font-mono text-xs">
          <div className="flex items-start justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold">
                ADVERSARY INTELLIGENCE DOSSIER
              </div>
              <h3 className="text-lg font-bold text-slate-100">{selectedActor.name}</h3>
              <div className="text-xs text-purple-400">{selectedActor.alias}</div>
            </div>
            <span className="px-2 py-1 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold rounded">
              STATE-LEVEL CAPABILITY
            </span>
          </div>

          <p className="text-slate-300 leading-relaxed text-xs">
            {selectedActor.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px] font-bold uppercase mb-1">Target Sectors</div>
              <ul className="space-y-1 text-slate-200">
                {selectedActor.targetSectors.map((sec, i) => (
                  <li key={i} className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span>{sec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px] font-bold uppercase mb-1">Signature Weaponized Tools</div>
              <ul className="space-y-1 text-slate-200">
                {selectedActor.signatureTools.map((tool, i) => (
                  <li key={i} className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <div className="text-slate-400 text-[10px] font-bold uppercase mb-1.5">Associated ICS Attack Techniques</div>
            <div className="flex flex-wrap gap-1.5">
              {selectedActor.associatedTechniques.map((tech, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-slate-800 border border-slate-700 text-cyan-300 rounded text-[11px]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="text-[11px] text-slate-500 border-t border-slate-800 pt-2 flex items-center justify-between">
            <span>VOLTGUARD IDS Heuristic Correlation Rules Active</span>
            <span className="text-cyan-400">Zero-Trust Baseline Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
};
