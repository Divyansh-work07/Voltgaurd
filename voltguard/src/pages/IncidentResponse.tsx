import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { SecurityIncident, IncidentStatus } from '../types';
import { exportIncidentsToCSV } from '../utils/export';
import {
  FileSpreadsheet,
  Shield,
  ShieldAlert,
  CheckCircle2,
  Clock,
  User,
  MessageSquare,
  Lock,
  Download,
  AlertTriangle,
  RotateCcw,
  Send
} from 'lucide-react';

const RESPONDERS = [
  'Senior OT Security Analyst',
  'Lead SCADA Automation Engineer',
  'Plant Safety Director',
  'Incident Response Commander'
];

export const IncidentResponse: React.FC = () => {
  const {
    incidents,
    updateIncidentStatus,
    assignIncident,
    addIncidentNote,
    isolateAssetSimulation,
    playSound
  } = useSimulation();

  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [newNoteText, setNewNoteText] = useState('');

  const filteredIncidents = incidents.filter(i => {
    if (filterStatus === 'ALL') return true;
    return i.status === filterStatus;
  });

  const selectedIncident = incidents.find(i => i.id === selectedIncidentId) || filteredIncidents[0] || null;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !newNoteText.trim()) return;
    addIncidentNote(selectedIncident.id, newNoteText.trim());
    setNewNoteText('');
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
            OT SECURITY OPERATIONS CENTER • INCIDENT WORKFLOW
          </div>
          <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2">
            <span>Cyber-Physical Incident Response Center</span>
          </h2>
        </div>

        {/* Action button to export CSV */}
        <button
          onClick={() => {
            exportIncidentsToCSV(incidents);
            playSound('click');
          }}
          className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold transition-colors flex items-center space-x-1.5"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span>Export Incidents CSV</span>
        </button>
      </div>

      {/* Main Layout: Incident List Left, Detail Inspector Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Incident List */}
        <div className="space-y-3">
          {/* Status filter pills */}
          <div className="flex items-center space-x-1 overflow-x-auto pb-1 text-xs font-mono">
            {['ALL', 'NEW', 'INVESTIGATING', 'CONTAINED', 'RESOLVED'].map(st => (
              <button
                key={st}
                onClick={() => {
                  setFilterStatus(st);
                  playSound('tab');
                }}
                className={`px-2.5 py-1 rounded text-[11px] whitespace-nowrap transition-colors ${
                  filterStatus === st
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {filteredIncidents.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/80 border border-slate-800 rounded-xl text-slate-400 text-xs font-mono">
                No incidents match filter "{filterStatus}".
              </div>
            ) : (
              filteredIncidents.map(inc => {
                const isSelected = selectedIncident?.id === inc.id;
                return (
                  <div
                    key={inc.id}
                    onClick={() => {
                      setSelectedIncidentId(inc.id);
                      playSound('click');
                    }}
                    className={`p-3 rounded-xl border text-left font-mono cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-slate-900 to-slate-950 border-cyan-500 shadow-[0_0_15px_rgba(0,242,254,0.15)]'
                        : 'bg-slate-950/80 border-slate-800/80 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] mb-1">
                      <span className="font-bold text-cyan-400">{inc.id}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          inc.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </div>

                    <div className="text-slate-100 font-bold text-xs truncate">{inc.title}</div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">Asset: {inc.affectedAssetName}</div>

                    <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
                      <span className="text-purple-400 font-bold">Risk: {inc.riskScore}/100</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          inc.status === 'NEW'
                            ? 'bg-rose-500/20 text-rose-400'
                            : inc.status === 'INVESTIGATING'
                            ? 'bg-amber-500/20 text-amber-400'
                            : inc.status === 'CONTAINED'
                            ? 'bg-indigo-500/20 text-indigo-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {inc.status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Incident Detail & Remediation Console */}
        <div className="lg:col-span-2">
          {selectedIncident ? (
            <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-4 font-mono text-xs">
              {/* Incident Header & Lifecycle Transitions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center space-x-2 text-[10px] text-cyan-400 font-bold">
                    <span>{selectedIncident.id}</span>
                    <span>•</span>
                    <span>RULE: {selectedIncident.detectedByRule}</span>
                    <span>•</span>
                    <span>{new Date(selectedIncident.timestamp).toLocaleString()}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100 mt-0.5">{selectedIncident.title}</h3>
                </div>

                {/* Status Switcher Buttons */}
                <div className="flex items-center space-x-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
                  {(['NEW', 'INVESTIGATING', 'CONTAINED', 'RESOLVED'] as IncidentStatus[]).map(st => (
                    <button
                      key={st}
                      onClick={() => updateIncidentStatus(selectedIncident.id, st)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${
                        selectedIncident.status === st
                          ? 'bg-cyan-500 text-black shadow-[0_0_8px_#00f2fe]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Responder Assignment & Evidence Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Assigned Responder</div>
                  <select
                    value={selectedIncident.assignedResponder}
                    onChange={(e) => assignIncident(selectedIncident.id, e.target.value)}
                    className="mt-1 w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 text-xs font-mono focus:outline-none"
                  >
                    <option value="Unassigned">Unassigned</option>
                    {RESPONDERS.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Multi-Domain Risk</div>
                  <div className="text-slate-200 mt-1 flex justify-between font-bold">
                    <span className="text-purple-400">Cyber: {selectedIncident.cyberRiskScore}%</span>
                    <span className="text-cyan-400">Physics: {selectedIncident.physicsRiskScore}%</span>
                  </div>
                </div>

                <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Quarantine Action</div>
                  <button
                    onClick={() => isolateAssetSimulation(selectedIncident.affectedAssetId, !selectedIncident.isSimulatedIsolated)}
                    className={`mt-1 w-full py-1 rounded text-[11px] font-bold transition-colors ${
                      selectedIncident.isSimulatedIsolated
                        ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50'
                        : 'bg-rose-600/30 text-rose-300 border border-rose-500/50 hover:bg-rose-600/40'
                    }`}
                  >
                    {selectedIncident.isSimulatedIsolated ? 'Asset Quarantined (Restore)' : 'Quarantine Asset (Isolate)'}
                  </button>
                </div>
              </div>

              {/* Description & Supporting Forensic Evidence */}
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Evidence Package & Telemetry State</div>
                <p className="text-slate-200 leading-relaxed text-xs">{selectedIncident.description}</p>
                {selectedIncident.evidenceData && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
                    <div>
                      <span className="text-slate-400">Expected Physical State:</span>
                      <div className="text-emerald-400 font-bold">{selectedIncident.evidenceData.expected || 'Nominal envelope'}</div>
                    </div>
                    <div>
                      <span className="text-slate-400">Observed Telemetry:</span>
                      <div className="text-rose-400 font-bold">{selectedIncident.evidenceData.observed || 'Process breach'}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Analyst Notes & Collaboration Thread */}
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-400 font-bold uppercase flex items-center space-x-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Analyst Investigation Notes</span>
                </div>

                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {selectedIncident.analystNotes.map((note, idx) => (
                    <div key={idx} className="p-2 rounded bg-slate-950/80 border border-slate-800/80 text-[11px] text-slate-300">
                      {note}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add operational forensic notes..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded flex items-center space-x-1 text-xs"
                  >
                    <Send className="w-3 h-3" />
                    <span>Post</span>
                  </button>
                </form>
              </div>

              {/* Immutable Audit Log History */}
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-400 font-bold uppercase flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  <span>Immutable Incident Audit Trail</span>
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 text-[10px]">
                  {selectedIncident.auditHistory.map((entry, idx) => (
                    <div key={idx} className="flex items-start justify-between p-1.5 rounded bg-slate-950/50 border border-slate-800/40">
                      <div>
                        <span className="font-bold text-cyan-400">[{entry.user}]</span>{' '}
                        <span className="text-slate-300">{entry.details}</span>
                      </div>
                      <span className="text-slate-500 ml-2 whitespace-nowrap">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-slate-950/80 border border-slate-800 rounded-xl text-slate-400 text-xs font-mono">
              Select an incident from the list to inspect forensic details and deploy mitigation actions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
