import React, { useEffect, useRef, useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { ShieldAlert } from 'lucide-react';

interface ToastItem {
  id: string;
  title: string;
  detail: string;
  severity: string;
}

export const ToastHost: React.FC = () => {
  const { events } = useSimulation();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    const newest = events[0];
    if (!newest || seen.current.has(newest.id)) return;
    seen.current.add(newest.id);
    setToasts(prev => [{
      id: newest.id,
      title: `${newest.ruleCode} · ${newest.assetId}`,
      detail: newest.ruleName,
      severity: newest.severity
    }, ...prev].slice(0, 3));
    const timer = window.setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newest.id));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [events]);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(100%-2rem,22rem)] flex-col gap-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-lg border bg-slate-950/95 p-3 font-mono text-xs shadow-glow backdrop-blur-md ${
            toast.severity === 'CRITICAL'
              ? 'border-rose-500/50'
              : toast.severity === 'HIGH'
                ? 'border-amber-500/40'
                : 'border-cyan-500/40'
          }`}
        >
          <div className="flex items-center gap-2 text-cyan-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span className="font-bold">{toast.title}</span>
          </div>
          <p className="mt-1 text-slate-300">{toast.detail}</p>
          <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">Simulated detection</p>
        </div>
      ))}
    </div>
  );
};
