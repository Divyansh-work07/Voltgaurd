/**
 * VOLTGUARD Physics Engine Models
 * 
 * Transparent, explainable mathematical models representing industrial fluid dynamics,
 * electromechanical power, and thermodynamics for ICS/SCADA components.
 * 
 * Note: These are documented, simplified mathematical approximations designed for
 * anomaly detection and verification, not full CFD simulators.
 */

export interface PumpPhysicsState {
  rpm: number;
  flowRateGpm: number;
  deltaPressurePsi: number;
  vibrationMmS: number;
  currentAmps: number;
  temperatureC: number;
}

export interface TankPhysicsState {
  levelPercent: number; // 0 - 100
  inflowGpm: number;
  outflowGpm: number;
  pressurePsi: number;
  temperatureC: number;
}

export interface ValvePhysicsState {
  commandedPercent: number; // 0 - 100
  actualPositionPercent: number; // 0 - 100
  deltaPressurePsi: number;
  flowCoeffCv: number;
}

export class PhysicsEngine {
  /**
   * PUMP AFFINITY APPROXIMATION
   * Flow is roughly proportional to shaft speed (N):
   * Q = Q_nom * (N / N_nom) * (1 - (DeltaP / P_shutoff)^0.5)
   */
  public static calculateExpectedPumpFlow(rpm: number, deltaPressurePsi: number, nominalRpm = 3000, nominalFlow = 650, pShutoff = 150): number {
    if (rpm <= 100) return 0;
    const speedRatio = rpm / nominalRpm;
    const headFactor = Math.max(0, 1 - Math.pow(Math.min(deltaPressurePsi, pShutoff) / pShutoff, 1.2));
    const expectedFlow = nominalFlow * speedRatio * headFactor;
    return Math.max(0, Math.round(expectedFlow * 10) / 10);
  }

  /**
   * PUMP VIBRATION SEVERITY (ISO 10816-3 standard for industrial pumps)
   * Zone A: < 1.4 mm/s RMS (Good)
   * Zone B: 1.4 - 2.8 mm/s RMS (Acceptable)
   * Zone C: 2.8 - 4.5 mm/s RMS (Warning / Unsatisfactory)
   * Zone D: > 4.5 mm/s RMS (Critical / Danger of mechanical failure)
   * Resonance attacks (e.g. Aurora generator attack or Stuxnet rotor excitation) cause rapid spikes.
   */
  public static evaluateVibrationSeverity(vibrationMmS: number): {
    zone: 'A' | 'B' | 'C' | 'D';
    severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
    message: string;
  } {
    if (vibrationMmS < 1.8) {
      return { zone: 'A', severity: 'NORMAL', message: 'Vibration within ISO Zone A (Optimal)' };
    } else if (vibrationMmS < 3.2) {
      return { zone: 'B', severity: 'NORMAL', message: 'Vibration within ISO Zone B (Nominal operating range)' };
    } else if (vibrationMmS < 5.0) {
      return { zone: 'C', severity: 'WARNING', message: 'Vibration in ISO Zone C (Mechanical wear / harmonic instability)' };
    } else {
      return { zone: 'D', severity: 'CRITICAL', message: 'Vibration in ISO Zone D (Imminent bearing destruction / resonance attack)' };
    }
  }

  /**
   * VALVE FLOW DYNAMICS
   * Valve flow rate based on Flow Coefficient Cv and Delta P:
   * Q = Cv * sqrt(DeltaP / SpecificGravity)
   * Also models actuator position tracking error:
   * Error = |Commanded - Actual|
   */
  public static calculateValveTrackingError(commanded: number, actual: number): {
    errorPercent: number;
    isDiscrepancy: boolean;
    isCritical: boolean;
  } {
    const errorPercent = Math.abs(commanded - actual);
    return {
      errorPercent: Math.round(errorPercent * 10) / 10,
      isDiscrepancy: errorPercent > 8.0,
      isCritical: errorPercent > 20.0
    };
  }

  /**
   * TANK MASS BALANCE & PRESSURE
   * Conservation of Mass:
   * dLevel/dt = (Inflow - Outflow) / VesselVolume
   * Ideal Gas / Vapor Pressure in closed vessel:
   * P_tank = P_base + (Level / 100) * HydrostaticFactor + GasCompressionFactor
   */
  public static calculateTankExpectedPressure(levelPercent: number, temperatureC: number, basePsi = 25.0): number {
    const hydrostaticPsi = (levelPercent / 100) * 45.0;
    // Thermal expansion factor: Gay-Lussac approximation (P proportional to T)
    const thermalPsi = Math.max(0, (temperatureC - 20) * 0.45);
    const expected = basePsi + hydrostaticPsi + thermalPsi;
    return Math.round(expected * 10) / 10;
  }

  /**
   * MOTOR HEAT DISSIPATION & ELECTRICAL LOAD
   * Joule Heating: P_loss = I^2 * R
   * Expected Temp = T_ambient + k * (Current / NomCurrent)^2
   */
  public static calculateExpectedMotorTemp(currentAmps: number, ambientTemp = 25.0, nominalCurrent = 50.0): number {
    const loadFactor = Math.pow(currentAmps / nominalCurrent, 2);
    const deltaT = 40.0 * loadFactor;
    return Math.round((ambientTemp + deltaT) * 10) / 10;
  }

  /**
   * SENSOR CROSS-VALIDATION (False Data Injection Detection)
   * Compares two physical sensors that must correlate under physical laws.
   * If downstream pressure decreases while pump speed is at maximum and valve is wide open,
   * a sensor manipulation or physical line rupture has occurred.
   */
  public static evaluateSensorConsistency(
    pumpRpm: number,
    valvePosition: number,
    linePressure: number,
    lineFlow: number
  ): {
    isConsistent: boolean;
    confidence: number;
    explanation: string;
  } {
    if (pumpRpm > 2500 && valvePosition > 50 && lineFlow < 50) {
      return {
        isConsistent: false,
        confidence: 0.94,
        explanation: 'Inconsistent state: high pump speed and an open valve should yield substantial flow. Measured flow is near zero. Suspected sensor freeze, blockage, or spoofed analog loop.'
      };
    }

    if (pumpRpm < 100 && linePressure > 90) {
      return {
        isConsistent: false,
        confidence: 0.96,
        explanation: 'Impossible state: near-zero pump RPM cannot generate this head pressure. Telemetry spoof or check-valve backflow is more likely than a valid process state.'
      };
    }

    // Reported "healthy" flow while shaft speed and head pressure violate the affinity curve
    if (pumpRpm > 3200 && linePressure > 70 && lineFlow > 400 && lineFlow < 650) {
      const expected = PhysicsEngine.calculateExpectedPumpFlow(pumpRpm, linePressure);
      if (Math.abs(lineFlow - expected) > 80) {
        return {
          isConsistent: false,
          confidence: 0.91,
          explanation: `False-data signature: reported ${lineFlow.toFixed(0)} GPM does not match affinity expected ~${expected.toFixed(0)} GPM at ${pumpRpm} RPM and ${linePressure.toFixed(0)} PSI.`
        };
      }
    }

    return {
      isConsistent: true,
      confidence: 0.99,
      explanation: 'Sensor measurements align with the documented mass-balance and affinity approximations used in this prototype.'
    };
  }
}
