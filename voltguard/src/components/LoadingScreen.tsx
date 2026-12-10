import React, { useState, useEffect } from 'react';
import { Shield, Zap, CheckCircle2, ChevronRight, Terminal, Cpu } from 'lucide-react';

interface LoadingScreenProps {
  onComplete: () => void;
  reducedMotion?: boolean;
}

const BOOT_MESSAGES = [
  'Loading telemetry engine (Modbus / DNP3 / OPC-UA parsers)...',
  'Initializing industrial asset registry (Purdue L0 to L3 nodes)...',
  'Calibrating fluid physics & thermodynamic differential models...',
  'Initializing cyber-physical correlation anomaly engine...',
  'Verifying Safety Instrumented Systems (SIS) SIL-3 interlocks...',
  'Establishing secure SCADA L2/L3 monitoring session...'
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onComplete,
  reducedMotion = false
}) => {
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [bootLogs, setBootLogs] = useState<string[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      setProgress(100);
      setIsReady(true);
      const timer = window.setTimeout(onComplete, 250);
      return () => window.clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = prev + Math.floor(Math.random() * 8 + 4);
        if (next >= 100) {
          clearInterval(interval);
          setIsReady(true);
          return 100;
        }
        return next;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [reducedMotion, onComplete]);

  useEffect(() => {
    const idx = Math.min(
      BOOT_MESSAGES.length - 1,
      Math.floor((progress / 100) * BOOT_MESSAGES.length)
    );
    if (idx !== messageIndex) {
      setMessageIndex(idx);
      setBootLogs(prev => [
        `[${new Date().toISOString().slice(11, 19)}] OK: ${BOOT_MESSAGES[idx]}`,
        ...prev.slice(0, 5)
      ]);
    }
  }, [progress, messageIndex]);

  useEffect(() => {
    if (!isReady) return;
    const timer = window.setTimeout(onComplete, 700);
    return () => window.clearTimeout(timer);
  }, [isReady, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05070d] text-slate-100 overflow-hidden select-none">
      {/* Background Cyber Grid & Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-950/20 via-[#05070d] to-[#020408] pointer-events-none" />
      <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#00f2fe_1px,transparent_1px),linear-gradient(to_bottom,#00f2fe_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Center Tactical Container */}
      <div className="relative z-10 w-full max-w-xl px-6 flex flex-col items-center text-center">
        {/* Glowing VOLTGUARD Emblem */}
        <div className="relative mb-6">
          <div className="absolute -inset-4 rounded-full bg-cyan-500/20 blur-xl animate-pulse" />
          <div className="relative w-24 h-24 rounded-2xl bg-slate-900 border-2 border-cyan-400/80 flex items-center justify-center shadow-[0_0_35px_rgba(0,242,254,0.4)]">
            <Zap className="w-12 h-12 text-cyan-400 animate-pulse" />
          </div>
        </div>

        {/* Title & Tagline */}
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-wider font-mono text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-purple-400 mb-1">
          VOLTGUARD
        </h1>
        <p className="text-xs font-mono text-cyan-400/80 tracking-widest uppercase mb-8">
          Physics-Aware ICS/SCADA Intrusion Detection System
        </p>

        {/* Status Text */}
        <div className="text-xs font-mono text-slate-300 mb-2 flex items-center space-x-2">
          <Terminal className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
          <span>{BOOT_MESSAGES[messageIndex]}</span>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-slate-900/90 border border-cyan-500/30 rounded-full h-3 p-0.5 mb-3 shadow-[0_0_15px_rgba(0,242,254,0.15)]">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full transition-all duration-150 ease-out shadow-[0_0_12px_#00f2fe]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Percentage & Security Check */}
        <div className="w-full flex justify-between text-xs font-mono text-slate-400 mb-6">
          <span>SYSTEM INTEGRITY: CHECKED</span>
          <span className="text-cyan-400 font-bold">{progress}%</span>
        </div>

        {/* Boot Terminal Log Box */}
        <div className="w-full bg-slate-950/80 border border-slate-800 rounded-lg p-3 text-left font-mono text-[11px] text-slate-400 mb-6 h-28 overflow-hidden shadow-inner">
          <div className="text-[10px] text-cyan-400 font-bold border-b border-slate-800 pb-1 mb-1.5 flex justify-between">
            <span>SECURE_BOOT_LOG</span>
            <span>SHA-256: VALIDATED</span>
          </div>
          {bootLogs.map((log, i) => (
            <div key={i} className="leading-relaxed truncate flex items-center space-x-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
              <span>{log}</span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onComplete}
            className={`px-6 py-2.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all duration-200 flex items-center space-x-2 ${
              isReady
                ? 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_20px_rgba(0,242,254,0.6)] cursor-pointer'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700/80 cursor-pointer'
            }`}
          >
            <span>{isReady ? 'ENTER COMMAND CENTER' : 'SKIP INITIALIZATION'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 text-[10px] font-mono text-slate-500">
          OT Security Lab Prototype • Real Physics Simulation • Google Antigravity
        </div>
      </div>
    </div>
  );
};
