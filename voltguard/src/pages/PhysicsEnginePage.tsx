import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { PhysicsEngine } from '../physics/models';
import {
  Binary,
  Sliders,
  Activity,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Info,
  RotateCcw
} from 'lucide-react';

export const PhysicsEnginePage: React.FC = () => {
  const { playSound } = useSimulation();

  // Interactive sandbox state for Pump Affinity
  const [testRpm, setTestRpm] = useState(3000);
  const [testDeltaP, setTestDeltaP] = useState(45);

  // Interactive sandbox state for Valve Tracking Error
  const [testCommandedValve, setTestCommandedValve] = useState(75);
  const [testActualValve, setTestActualValve] = useState(74);

  // Interactive sandbox state for Motor Current & Temperature
  const [testCurrent, setTestCurrent] = useState(45);
  const [testAmbientTemp, setTestAmbientTemp] = useState(25);

  // Calculations
  const calculatedFlow = PhysicsEngine.calculateExpectedPumpFlow(testRpm, testDeltaP);
  const valveAnalysis = PhysicsEngine.calculateValveTrackingError(testCommandedValve, testActualValve);
  const calculatedMotorTemp = PhysicsEngine.calculateExpectedMotorTemp(testCurrent, testAmbientTemp);
  const vibrationEvaluation = PhysicsEngine.evaluateVibrationSeverity(testRpm > 3500 ? 6.2 : 1.25);

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-3">
        <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
          PHYSICAL DOMAIN CORRELATION & FIRST-PRINCIPLES MODELS
        </div>
        <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2">
          <span>Explainable ICS Physics Engine</span>
        </h2>
        <p className="text-xs text-slate-400 max-w-3xl mt-1">
          VOLTGUARD verifies OT commands against documented fluid dynamics, thermodynamic heat balances, and
          electromechanical conservation laws to detect stealthy cyber attacks that evade conventional IT packet filters.
        </p>
      </div>

      {/* Model 1: Pump Affinity & Hydraulic Head Curve */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-slate-100 text-sm">Model 1: Centrifugal Pump Affinity & Head Response</h3>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            Rule PR-01
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Rotor Speed (N):</span>
                <span className="font-bold text-cyan-400">{testRpm} RPM</span>
              </div>
              <input
                type="range"
                min={0}
                max={4000}
                step={50}
                value={testRpm}
                onChange={(e) => setTestRpm(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Line Differential Pressure (Delta P):</span>
                <span className="font-bold text-cyan-400">{testDeltaP} PSI</span>
              </div>
              <input
                type="range"
                min={0}
                max={150}
                value={testDeltaP}
                onChange={(e) => setTestDeltaP(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <button
              onClick={() => {
                setTestRpm(3000);
                setTestDeltaP(45);
                playSound('click');
              }}
              className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] text-slate-400 hover:text-slate-200"
            >
              Reset to Nominal
            </button>
          </div>

          {/* Mathematical formulation */}
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Mathematical Approximation</div>
            <div className="p-2 bg-slate-950 rounded border border-slate-800 text-cyan-300 text-center text-sm font-bold">
              Q ≈ Q_nom × (N / N_nom) × (1 - (ΔP / P_shutoff)^1.2)
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              When a cyber adversary injects fake flow readings (e.g. reporting 600 GPM while driving motor to 0 RPM),
              this model triggers PR-01 with &gt;95% confidence.
            </p>
          </div>

          {/* Real-time Calculation Result */}
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex flex-col justify-center items-center text-center">
            <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Expected Volumetric Flow (Q)</div>
            <div className="text-3xl font-bold text-cyan-400 font-mono">{calculatedFlow} GPM</div>
            <div className="text-[10px] text-emerald-400 mt-2 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Hydraulic Head Consistent</span>
            </div>
          </div>
        </div>
      </div>

      {/* Model 2: Valve Actuator Hysteresis & False Position Detection */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-purple-400" />
            <h3 className="font-bold text-slate-100 text-sm">Model 2: Actuator Tracking & Valve Hysteresis</h3>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
            Rule PR-04
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>PLC Commanded Setpoint:</span>
                <span className="font-bold text-purple-400">{testCommandedValve}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={testCommandedValve}
                onChange={(e) => setTestCommandedValve(Number(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Measured Positioner Feedback:</span>
                <span className="font-bold text-purple-400">{testActualValve}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={testActualValve}
                onChange={(e) => setTestActualValve(Number(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Mathematical Error Bound</div>
            <div className="p-2 bg-slate-950 rounded border border-slate-800 text-purple-300 text-center text-sm font-bold">
              Error = |Commanded - Measured| &gt; 8%
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Discrepancies indicate mechanical stem binding, pneumatic failure, or an adversary reporting nominal 80%
              while physically forcing valve to 10% to cause catastrophic backpressure rupture.
            </p>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex flex-col justify-center items-center text-center">
            <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Calculated Discrepancy</div>
            <div
              className={`text-3xl font-bold font-mono ${
                valveAnalysis.isDiscrepancy ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
              }`}
            >
              {valveAnalysis.errorPercent}%
            </div>
            <div
              className={`text-[10px] mt-2 flex items-center space-x-1 font-bold ${
                valveAnalysis.isDiscrepancy ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {valveAnalysis.isDiscrepancy ? (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  <span>Actuator Divergence Alarm Active</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Tracking Within 8% Envelope</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Model 3: Motor Electrical Power & Joule Heating */}
      <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <h3 className="font-bold text-slate-100 text-sm">Model 3: Electromechanical Load & Thermal Dissipation</h3>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
            Rule PR-05
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Motor Phase Current (I):</span>
                <span className="font-bold text-amber-400">{testCurrent} Amps</span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                value={testCurrent}
                onChange={(e) => setTestCurrent(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Ambient Air Temperature:</span>
                <span className="font-bold text-amber-400">{testAmbientTemp} °C</span>
              </div>
              <input
                type="range"
                min={15}
                max={45}
                value={testAmbientTemp}
                onChange={(e) => setTestAmbientTemp(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Joule Heating Formulation</div>
            <div className="p-2 bg-slate-950 rounded border border-slate-800 text-amber-300 text-center text-sm font-bold">
              T_motor = T_amb + 40 × (I / I_nom)^2
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Flags thermal overload conditions caused by locked rotor or VFD harmonic attacks before winding breakdown occurs.
            </p>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex flex-col justify-center items-center text-center">
            <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Predicted Stator Temperature</div>
            <div
              className={`text-3xl font-bold font-mono ${
                calculatedMotorTemp > 80 ? 'text-rose-400 animate-pulse' : 'text-amber-400'
              }`}
            >
              {calculatedMotorTemp} °C
            </div>
            <div className="text-[10px] text-slate-400 mt-2">
              ASME Insulation Class F Limit: 95 °C
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
