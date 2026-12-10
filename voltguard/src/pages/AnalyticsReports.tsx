import React, { useMemo, useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { exportTelemetryToCSV, exportIncidentsToCSV, triggerPrintReport } from '../utils/export';
import {
  BarChart3,
  Download,
  Printer,
  PieChart,
  Activity,
  Shield,
  Layers,
  TrendingUp,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

export const AnalyticsReports: React.FC = () => {
  const { assets, incidents, events, overallRiskScore, cyberRisk, physicsRisk, playSound } = useSimulation();
  const [rangeHours, setRangeHours] = useState<number>(24);

  const since = Date.now() - rangeHours * 60 * 60 * 1000;
  const rangedIncidents = incidents.filter(i => i.timestamp >= since);
  const rangedEvents = events.filter(e => e.timestamp >= since);

  const criticalIncidents = rangedIncidents.filter(i => i.severity === 'CRITICAL').length;
  const highIncidents = rangedIncidents.filter(i => i.severity === 'HIGH').length;
  const resolvedIncidents = rangedIncidents.filter(i => i.status === 'RESOLVED').length;
  const containedIncidents = rangedIncidents.filter(i => i.status === 'CONTAINED').length;

  const resolutionRate = rangedIncidents.length > 0 ? Math.round(((resolvedIncidents + containedIncidents) / rangedIncidents.length) * 100) : 100;

  const affectedRank = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const inc of rangedIncidents) {
      const cur = counts.get(inc.affectedAssetId) ?? { name: inc.affectedAssetName, count: 0 };
      cur.count += 1;
      counts.set(inc.affectedAssetId, cur);
    }
    return [...counts.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 5);
  }, [rangedIncidents]);

  return (
    <div className="space-y-4 pb-8 print:p-6 print:bg-white print:text-black">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 print:border-black">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold print:text-blue-700">
            METRICS, COMPLIANCE & FORENSIC REPORTING
          </div>
          <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2 print:text-black">
            <span>Cyber-Physical Security Analytics & Reports</span>
          </h2>
        </div>

        <div className="flex items-center space-x-2 print:hidden">
          <select
            value={rangeHours}
            onChange={e => setRangeHours(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-mono text-slate-200"
          >
            <option value={1}>Last 1 hour</option>
            <option value={6}>Last 6 hours</option>
            <option value={24}>Last 24 hours</option>
            <option value={168}>Last 7 days</option>
          </select>
          <button
            onClick={() => {
              exportTelemetryToCSV(assets);
              playSound('click');
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Telemetry CSV</span>
          </button>

          <button
            onClick={() => {
              exportIncidentsToCSV(incidents);
              playSound('click');
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5 text-purple-400" />
            <span>Incidents CSV</span>
          </button>

          <button
            onClick={() => {
              triggerPrintReport();
              playSound('click');
            }}
            className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono font-bold flex items-center space-x-1.5 shadow-[0_0_12px_rgba(0,242,254,0.3)]"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Executive Brief</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-3.5 backdrop-blur-md shadow-lg print:border print:border-slate-300">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">Overall Plant Risk</span>
          <div className="text-2xl font-bold text-cyan-400 mt-1">{overallRiskScore}/100</div>
          <span className="text-[10px] text-slate-400">Weighted Cyber-Physical Score</span>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-3.5 backdrop-blur-md shadow-lg print:border print:border-slate-300">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">Incident Containment</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{resolutionRate}%</div>
          <span className="text-[10px] text-slate-400">{containedIncidents + resolvedIncidents} Contained/Resolved</span>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-3.5 backdrop-blur-md shadow-lg print:border print:border-slate-300">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">Mean Time to Detect (MTTD)</span>
          <div className="text-2xl font-bold text-purple-400 mt-1">{rangedIncidents.length}</div>
          <span className="text-[10px] text-slate-400">Open + historical in selected range</span>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-3.5 backdrop-blur-md shadow-lg print:border print:border-slate-300">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">Detections in Range</span>
          <div className="text-2xl font-bold text-slate-100 mt-1">{rangedEvents.length}</div>
          <span className="text-[10px] text-slate-400">Rule firings from live simulation state</span>
        </div>
      </div>

      {/* Cyber vs Physics Domain Correlation Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
        {/* Domain Risk Bar Comparison */}
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-slate-100 text-sm">Cyber vs Physics Domain Correlation</span>
            <span className="text-[10px] text-cyan-400 font-bold">Purdue Model L0-L2</span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-purple-400 font-bold">Cyber Threat Indicator</span>
                <span className="font-bold text-slate-200">{cyberRisk}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-purple-500 h-full transition-all duration-300"
                  style={{ width: `${cyberRisk}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400">Modbus FC16 writes, packet rate surges, auth attempts</span>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-cyan-400 font-bold">Physical Process Deviation</span>
                <span className="font-bold text-slate-200">{physicsRisk}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-cyan-400 h-full transition-all duration-300"
                  style={{ width: `${physicsRisk}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400">Vessel pressure accumulation, pump vibration, valve hysteresis</span>
            </div>
          </div>

          <div className="p-3 rounded bg-slate-900/60 border border-slate-800 text-[11px] leading-relaxed text-slate-300">
            <strong className="text-cyan-400">Correlation Diagnosis:</strong>{' '}
            {cyberRisk > 40 && physicsRisk > 40
              ? 'Coordinated cyber-physical intrusion detected. Unauthorized network packets directly driving physical equipment outside safe ASME/ISO operating boundaries.'
              : cyberRisk > 40
              ? 'Cyber threat detected on fieldbus or supervisory network. Physical safety interlocks currently holding process steady.'
              : physicsRisk > 40
              ? 'Physical process deviation detected without network intrusion signatures. Possible mechanical failure, wear, or local physical tampering.'
              : 'All industrial process and network parameters operating within normal deterministic envelope.'}
          </div>
        </div>

        {/* Severity & Incident Resolution Stats */}
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-slate-100 text-sm">Incident Severity Distribution</span>
            <span className="text-[10px] text-slate-400">Total: {rangedIncidents.length}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-rose-400 font-bold uppercase">Critical Severity</div>
              <div className="text-2xl font-bold text-rose-400 mt-1">{criticalIncidents}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Emergency response required</div>
            </div>

            <div className="p-3 rounded bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-[10px] text-amber-400 font-bold uppercase">High Severity</div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{highIncidents}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Investigating / Contained</div>
            </div>
          </div>

          <div className="pt-2">
            <div className="text-[10px] text-slate-400 font-bold uppercase mb-2">Most Frequently Affected Assets</div>
            <div className="space-y-1.5 text-xs">
              {affectedRank.length === 0 && (
                <div className="text-slate-500">No incidents in this window. Run a training scenario to populate counts.</div>
              )}
              {affectedRank.map(([id, info]) => (
                <div key={id} className="flex justify-between items-center p-2 rounded bg-slate-900/40 border border-slate-800/60">
                  <span className="font-bold text-slate-200">{id}</span>
                  <span className="text-slate-400 truncate px-2">{info.name}</span>
                  <span className="font-bold text-cyan-400">{info.count} incident(s)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
