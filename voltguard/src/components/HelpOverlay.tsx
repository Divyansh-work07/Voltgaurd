import React from 'react';
import { X } from 'lucide-react';

interface HelpOverlayProps {
  onClose: () => void;
}

export const HelpOverlay: React.FC<HelpOverlayProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-cyan-500/30 bg-slate-950 p-5 font-mono text-xs text-slate-200 shadow-glow">
        <div className="mb-3 flex items-start justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Operator brief</div>
            <h2 className="text-lg font-bold text-slate-100">How VOLTGUARD works</h2>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:text-cyan-300" aria-label="Close help">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-3 leading-relaxed text-slate-300">
          VOLTGUARD is a training prototype. Telemetry, detections, and containment actions exist only inside this browser simulation.
        </p>
        <ol className="list-decimal space-y-2 pl-4 text-slate-300">
          <li>Use Live Monitoring to watch simulated process values and thresholds.</li>
          <li>Start a scenario from Attack Simulator. The physics and cyber rules score the same tick.</li>
          <li>Combined risk = cyber risk × cyber weight + physics risk × physics weight (0–100).</li>
          <li>Open Incident Response to acknowledge, assign, isolate in-sim, and resolve cases.</li>
          <li>Learn & Missions scores answers against stored correct indexes, not always-true checks.</li>
        </ol>
        <p className="mt-4 text-[10px] text-slate-500">
          Keyboard: Tab through controls. Skip boot from the loading screen. Reduced motion is honored from Settings or OS preference.
        </p>
      </div>
    </div>
  );
};
