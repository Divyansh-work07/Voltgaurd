import { IndustrialAsset, TelemetryReading, AttackScenario, SystemSettingsConfig } from '../types';

export const INITIAL_ASSETS: IndustrialAsset[] = [
  {
    id: 'PUMP_01',
    name: 'PUMP_01 (High-Pressure Feed)',
    type: 'PUMP',
    purdueLevel: 'L0_PROCESS',
    zone: 'Zone 1 - Fluid Transfer',
    ipAddress: '192.168.10.11',
    macAddress: '00:1E:C2:5A:11:01',
    status: 'HEALTHY',
    health: 98,
    riskScore: 6,
    cyberRisk: 4,
    physicsRisk: 8,
    firmwareVersion: 'v4.2.1-sec',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [-6, 0, 3],
    description: 'Primary multistage centrifugal feed pump delivering pressurized coolant to reaction vessel TANK_101.',
    nominalSpecs: {
      nominalRpm: 3000,
      nominalFlow: 650,
      maxPressure: 150,
      maxTemp: 85,
      maxVibration: 4.5
    },
    telemetry: {
      timestamp: Date.now(),
      temperature: 52.4,
      pressure: 46.2,
      vibration: 1.25,
      speed: 2980,
      flowRate: 642.0,
      valvePosition: 100,
      valveCommanded: 100,
      liquidLevel: 0,
      motorCurrent: 44.5,
      frequency: 60.0,
      networkPacketRate: 420,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 12.4,
      plcWriteRate: 120,
      activeConnections: 3
    },
    telemetryHistory: []
  },
  {
    id: 'PUMP_02',
    name: 'PUMP_02 (Secondary Booster)',
    type: 'PUMP',
    purdueLevel: 'L0_PROCESS',
    zone: 'Zone 1 - Fluid Transfer',
    ipAddress: '192.168.10.12',
    macAddress: '00:1E:C2:5A:11:02',
    status: 'HEALTHY',
    health: 99,
    riskScore: 4,
    cyberRisk: 2,
    physicsRisk: 6,
    firmwareVersion: 'v4.2.1-sec',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [-6, 0, -3],
    description: 'Auxiliary standby booster pump configured for redundant automated failover.',
    nominalSpecs: {
      nominalRpm: 2800,
      nominalFlow: 500,
      maxPressure: 130,
      maxTemp: 85,
      maxVibration: 4.5
    },
    telemetry: {
      timestamp: Date.now(),
      temperature: 38.1,
      pressure: 22.0,
      vibration: 0.4,
      speed: 0,
      flowRate: 0.0,
      valvePosition: 0,
      valveCommanded: 0,
      liquidLevel: 0,
      motorCurrent: 0.0,
      frequency: 60.0,
      networkPacketRate: 150,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 12.1,
      plcWriteRate: 40,
      activeConnections: 2
    },
    telemetryHistory: []
  },
  {
    id: 'TANK_101',
    name: 'TANK_101 (Chemical Pressure Vessel)',
    type: 'TANK',
    purdueLevel: 'L0_PROCESS',
    zone: 'Zone 2 - Containment Battery',
    ipAddress: '192.168.10.21',
    macAddress: '00:1E:C2:5A:21:01',
    status: 'HEALTHY',
    health: 96,
    riskScore: 8,
    cyberRisk: 5,
    physicsRisk: 11,
    firmwareVersion: 'v2.1.0-ot',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [0, 0, 0],
    description: 'Main 5,000-gallon ASME Section VIII pressure containment vessel with hydrostatic sensors.',
    nominalSpecs: {
      maxPressure: 95.0,
      maxTemp: 80.0
    },
    telemetry: {
      timestamp: Date.now(),
      temperature: 48.6,
      pressure: 54.8,
      vibration: 0.3,
      speed: 0,
      flowRate: 642.0,
      valvePosition: 75,
      valveCommanded: 75,
      liquidLevel: 68.2,
      motorCurrent: 0.0,
      frequency: 60.0,
      networkPacketRate: 280,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 12.3,
      plcWriteRate: 80,
      activeConnections: 4
    },
    telemetryHistory: []
  },
  {
    id: 'VALVE_201',
    name: 'VALVE_201 (Flow Control Actuator)',
    type: 'VALVE',
    purdueLevel: 'L0_PROCESS',
    zone: 'Zone 1 - Fluid Transfer',
    ipAddress: '192.168.10.31',
    macAddress: '00:1E:C2:5A:31:01',
    status: 'HEALTHY',
    health: 97,
    riskScore: 7,
    cyberRisk: 3,
    physicsRisk: 10,
    firmwareVersion: 'v1.8.4',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [4, 0, 2],
    description: 'Electropneumatic globe valve with 4-20mA smart positioner regulating vessel outflow.',
    nominalSpecs: {
      maxPressure: 150
    },
    telemetry: {
      timestamp: Date.now(),
      temperature: 32.0,
      pressure: 44.5,
      vibration: 0.2,
      speed: 0,
      flowRate: 635.0,
      valvePosition: 74.8,
      valveCommanded: 75.0,
      liquidLevel: 0,
      motorCurrent: 0.0,
      frequency: 60.0,
      networkPacketRate: 190,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 12.0,
      plcWriteRate: 30,
      activeConnections: 2
    },
    telemetryHistory: []
  },
  {
    id: 'VALVE_202',
    name: 'VALVE_202 (Emergency Relief Valve)',
    type: 'VALVE',
    purdueLevel: 'L0_PROCESS',
    zone: 'Zone 2 - Containment Battery',
    ipAddress: '192.168.10.32',
    macAddress: '00:1E:C2:5A:31:02',
    status: 'HEALTHY',
    health: 100,
    riskScore: 2,
    cyberRisk: 2,
    physicsRisk: 2,
    firmwareVersion: 'v1.8.4',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [0, 5, 0],
    description: 'High-speed pilot-operated emergency pressure relief valve venting to containment flare.',
    nominalSpecs: {
      maxPressure: 100
    },
    telemetry: {
      timestamp: Date.now(),
      temperature: 28.0,
      pressure: 54.8,
      vibration: 0.1,
      speed: 0,
      flowRate: 0.0,
      valvePosition: 0.0,
      valveCommanded: 0.0,
      liquidLevel: 0,
      motorCurrent: 0.0,
      frequency: 60.0,
      networkPacketRate: 110,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 12.0,
      plcWriteRate: 10,
      activeConnections: 2
    },
    telemetryHistory: []
  },
  {
    id: 'PLC_CORE_01',
    name: 'PLC_CORE_01 (Siemens S7-1500 Controller)',
    type: 'PLC',
    purdueLevel: 'L1_CONTROL',
    zone: 'Zone 3 - Control Room Rack A',
    ipAddress: '192.168.10.100',
    macAddress: '00:1B:1B:3C:99:01',
    status: 'HEALTHY',
    health: 98,
    riskScore: 5,
    cyberRisk: 6,
    physicsRisk: 4,
    firmwareVersion: 'v2.9.2-signed',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [8, 0, -4],
    description: 'Master programmable logic controller running PID loops for pump speed and pressure balancing.',
    nominalSpecs: {},
    telemetry: {
      timestamp: Date.now(),
      temperature: 41.2,
      pressure: 0,
      vibration: 0,
      speed: 0,
      flowRate: 0,
      valvePosition: 0,
      valveCommanded: 0,
      liquidLevel: 0,
      motorCurrent: 0,
      frequency: 60.0,
      networkPacketRate: 920,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 12.8,
      plcWriteRate: 640,
      activeConnections: 6
    },
    telemetryHistory: []
  },
  {
    id: 'PLC_SAFETY_02',
    name: 'PLC_SAFETY_02 (Triconex Safety Interlock SIS)',
    type: 'PLC',
    purdueLevel: 'L1_CONTROL',
    zone: 'Zone 3 - Control Room Rack A',
    ipAddress: '192.168.10.101',
    macAddress: '00:1B:1B:3C:99:02',
    status: 'HEALTHY',
    health: 100,
    riskScore: 2,
    cyberRisk: 1,
    physicsRisk: 2,
    firmwareVersion: 'v3.4.0-TUV-SIL3',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [8, 0, -6],
    description: 'Triple-Modular Redundant (TMR) Safety Instrumented System (SIS) with SIL-3 certified watchdog logic.',
    nominalSpecs: {},
    telemetry: {
      timestamp: Date.now(),
      temperature: 36.5,
      pressure: 0,
      vibration: 0,
      speed: 0,
      flowRate: 0,
      valvePosition: 0,
      valveCommanded: 0,
      liquidLevel: 0,
      motorCurrent: 0,
      frequency: 60.0,
      networkPacketRate: 480,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 8.2,
      plcWriteRate: 210,
      activeConnections: 3
    },
    telemetryHistory: []
  },
  {
    id: 'SWITCH_OT_01',
    name: 'SWITCH_OT_01 (Cisco Stratix 5700 Managed)',
    type: 'SWITCH',
    purdueLevel: 'L2_SUPERVISORY',
    zone: 'Zone 4 - Core Communications',
    ipAddress: '192.168.10.254',
    macAddress: '00:00:0C:9F:F0:01',
    status: 'HEALTHY',
    health: 99,
    riskScore: 3,
    cyberRisk: 4,
    physicsRisk: 2,
    firmwareVersion: 'IOS-XE 17.6.3a',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [8, 0, 4],
    description: 'Industrial Gigabit Ethernet switch handling Modbus TCP, CIP, and PROFINET fieldbus traffic.',
    nominalSpecs: {},
    telemetry: {
      timestamp: Date.now(),
      temperature: 39.0,
      pressure: 0,
      vibration: 0,
      speed: 0,
      flowRate: 0,
      valvePosition: 0,
      valveCommanded: 0,
      liquidLevel: 0,
      motorCurrent: 0,
      frequency: 60.0,
      networkPacketRate: 850,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 0,
      plcWriteRate: 0,
      activeConnections: 18
    },
    telemetryHistory: []
  },
  {
    id: 'HMI_OPERATOR_01',
    name: 'HMI_OPERATOR_01 (Supervisory SCADA Workstation)',
    type: 'HMI',
    purdueLevel: 'L2_SUPERVISORY',
    zone: 'Zone 5 - Central Control Room',
    ipAddress: '192.168.10.50',
    macAddress: '00:50:56:A1:72:01',
    status: 'HEALTHY',
    health: 97,
    riskScore: 6,
    cyberRisk: 7,
    physicsRisk: 4,
    firmwareVersion: 'SCADA Core v8.12',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [6, 0, 0],
    description: 'Dual-monitor human-machine interface console displaying real-time mimic diagrams and setpoint controls.',
    nominalSpecs: {},
    telemetry: {
      timestamp: Date.now(),
      temperature: 34.2,
      pressure: 0,
      vibration: 0,
      speed: 0,
      flowRate: 0,
      valvePosition: 0,
      valveCommanded: 0,
      liquidLevel: 0,
      motorCurrent: 0,
      frequency: 60.0,
      networkPacketRate: 340,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 0,
      plcWriteRate: 0,
      activeConnections: 5
    },
    telemetryHistory: []
  },
  {
    id: 'TURBINE_01',
    name: 'GENERATOR_TURBINE_01 (Auxiliary Steam Turbine)',
    type: 'TURBINE',
    purdueLevel: 'L0_PROCESS',
    zone: 'Zone 6 - Power Generation',
    ipAddress: '192.168.10.77',
    macAddress: '00:1E:C2:5A:77:01',
    status: 'HEALTHY',
    health: 98,
    riskScore: 5,
    cyberRisk: 3,
    physicsRisk: 6,
    firmwareVersion: 'v3.1.9-pwr',
    lastSeen: Date.now(),
    isIsolated: false,
    commandsBlocked: false,
    position3D: [-3, 0, -6],
    description: '3.5 MW cogeneration steam turbine providing emergency plant power and grid synchronization.',
    nominalSpecs: {
      nominalRpm: 3600,
      maxVibration: 4.0,
      maxTemp: 95.0
    },
    telemetry: {
      timestamp: Date.now(),
      temperature: 68.4,
      pressure: 82.0,
      vibration: 1.4,
      speed: 3600,
      flowRate: 420.0,
      valvePosition: 80,
      valveCommanded: 80,
      liquidLevel: 0,
      motorCurrent: 78.0,
      frequency: 60.02,
      networkPacketRate: 310,
      authFailures: 0,
      unauthorizedCommands: 0,
      plcCycleTime: 10.5,
      plcWriteRate: 90,
      activeConnections: 3
    },
    telemetryHistory: []
  }
];

export class SimulationEngine {
  private assets: IndustrialAsset[];
  private activeScenario: AttackScenario | null = null;
  private scenarioElapsedSeconds: number = 0;
  private isPaused: boolean = false;
  private speedMultiplier: number = 1.0;
  private tickCount: number = 0;

  constructor() {
    this.assets = JSON.parse(JSON.stringify(INITIAL_ASSETS));
    // Pre-fill 20 telemetry history points for smooth baseline charts
    this.prefillHistory();
  }

  private prefillHistory() {
    const now = Date.now();
    for (let i = 20; i >= 0; i--) {
      const ts = now - i * 1000;
      this.assets.forEach(asset => {
        const t = { ...asset.telemetry, timestamp: ts };
        asset.telemetryHistory.push(t);
      });
    }
  }

  public getAssets(): IndustrialAsset[] {
    return this.assets;
  }

  public getActiveScenario(): AttackScenario | null {
    return this.activeScenario;
  }

  public getScenarioElapsed(): number {
    return this.scenarioElapsedSeconds;
  }

  public isRunning(): boolean {
    return !this.isPaused;
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
  }

  public setSpeed(multiplier: number) {
    this.speedMultiplier = multiplier;
  }

  public startScenario(scenario: AttackScenario) {
    this.activeScenario = scenario;
    this.scenarioElapsedSeconds = 0;
  }

  public resetScenario() {
    this.activeScenario = null;
    this.scenarioElapsedSeconds = 0;
    // Reset all assets to healthy baseline values while preserving isolation states
    const baseline = JSON.parse(JSON.stringify(INITIAL_ASSETS));
    this.assets = this.assets.map(a => {
      const b = baseline.find((x: IndustrialAsset) => x.id === a.id) || a;
      return {
        ...b,
        isIsolated: a.isIsolated,
        commandsBlocked: a.commandsBlocked,
        telemetryHistory: a.telemetryHistory
      };
    });
  }

  public isolateAsset(assetId: string, isolated: boolean) {
    const asset = this.assets.find(a => a.id === assetId);
    if (asset) {
      asset.isIsolated = isolated;
      if (isolated) {
        // Simulated isolation: drop network packets, prevent remote writes
        asset.telemetry.networkPacketRate = 0;
        asset.telemetry.unauthorizedCommands = 0;
        asset.telemetry.authFailures = 0;
        asset.telemetry.activeConnections = 0;
      }
    }
  }

  public blockCommands(assetId: string, blocked: boolean) {
    const asset = this.assets.find(a => a.id === assetId);
    if (asset) {
      asset.commandsBlocked = blocked;
      if (blocked) {
        asset.telemetry.unauthorizedCommands = 0;
      }
    }
  }

  public setAssetProperty(assetId: string, updates: Partial<TelemetryReading>) {
    const asset = this.assets.find(a => a.id === assetId);
    if (asset) {
      asset.telemetry = { ...asset.telemetry, ...updates };
    }
  }

  /**
   * Main simulation step called periodically (e.g. every 1000ms / speed).
   * Runs physics updates, noise generation, and scenario injection.
   */
  public tick(settings: SystemSettingsConfig): IndustrialAsset[] {
    if (this.isPaused) return this.assets;

    this.tickCount++;
    const now = Date.now();
    const dt = 1.0 * this.speedMultiplier;

    if (this.activeScenario) {
      this.scenarioElapsedSeconds += dt;
      if (this.scenarioElapsedSeconds > this.activeScenario.durationSeconds) {
        // Scenario holds at final state until user resets or changes scenario
      }
    }

    // Process each asset
    this.assets.forEach(asset => {
      const t = asset.telemetry;
      t.timestamp = now;

      // Small deterministic pseudo-random noise for physical realism
      const noise = (Math.sin(this.tickCount * 0.4 + asset.id.length) * 0.05);

      // BASELINE NOMINAL DYNAMICS
      if (asset.id === 'PUMP_01') {
        if (!asset.isIsolated && !asset.commandsBlocked) {
          // Nominal speed slightly oscillates around 2980 RPM
          t.speed = Math.round(2980 + noise * 40);
          t.flowRate = Math.round((640 + noise * 25) * 10) / 10;
          t.vibration = Math.round((1.2 + Math.abs(noise) * 0.4) * 100) / 100;
          t.motorCurrent = Math.round((44.5 + noise * 2) * 10) / 10;
          t.temperature = Math.round((52.0 + noise * 1.5) * 10) / 10;
        } else if (asset.isIsolated) {
          // Controlled safe rundown
          t.speed = Math.max(0, t.speed - 300);
          t.flowRate = Math.max(0, t.flowRate - 80);
          t.motorCurrent = Math.max(0, t.motorCurrent - 10);
        }
      }

      if (asset.id === 'TANK_101') {
        t.pressure = Math.round((54.0 + noise * 2.5) * 10) / 10;
        t.liquidLevel = Math.round((68.0 + noise * 1.5) * 10) / 10;
        t.temperature = Math.round((48.0 + noise * 1.0) * 10) / 10;
      }

      if (asset.id === 'VALVE_201') {
        t.valveCommanded = 75.0;
        t.valvePosition = Math.round((74.8 + noise * 0.5) * 10) / 10;
      }

      if (asset.id === 'PLC_CORE_01') {
        t.plcCycleTime = Math.round((12.5 + noise * 0.8) * 10) / 10;
        t.networkPacketRate = Math.round(900 + noise * 60);
      }

      if (asset.id === 'SWITCH_OT_01') {
        t.networkPacketRate = Math.round(850 + noise * 50);
      }

      // ==========================================
      // ACTIVE SCENARIO INJECTION (SAFE TRAINING MODE)
      // ==========================================
      if (this.activeScenario && !asset.isIsolated) {
        const elapsed = this.scenarioElapsedSeconds;
        const scenId = this.activeScenario.id;

        // Scen 02: Abnormal Pressure Surge
        if (scenId === 'scen-02') {
          if (asset.id === 'VALVE_201') {
            t.valvePosition = Math.max(10, 75 - elapsed * 2.5); // Valve pinches shut
          }
          if (asset.id === 'TANK_101') {
            // Pressure accumulates rapidly as valve shuts
            t.pressure = Math.min(135, Math.round((54 + elapsed * 1.8) * 10) / 10);
            t.liquidLevel = Math.min(98, Math.round((68 + elapsed * 0.8) * 10) / 10);
          }
        }

        // Scen 03: Sensor Value Manipulation (FDI)
        if (scenId === 'scen-03' && asset.id === 'PUMP_01') {
          // Attacker injects false normal telemetry:
          // Reported flow looks fine (580 GPM), but real physical pump speed & pressure are abnormal
          t.speed = 3450;
          t.flowRate = 585.0; // Faked!
          t.pressure = Math.min(125, 46 + elapsed * 1.5);
          t.vibration = Math.min(6.5, 1.2 + elapsed * 0.15); // Physical cavitation shaking
        }

        // Scen 04: Unexpected PLC Command Injection (Stuxnet Pattern)
        if (scenId === 'scen-04') {
          if (asset.id === 'PLC_CORE_01') {
            t.unauthorizedCommands = Math.min(18, Math.floor(elapsed * 0.4));
            t.plcWriteRate = 1850;
          }
          if (asset.id === 'PUMP_01') {
            // Overspeed commanded
            t.speed = Math.min(3820, Math.round(2980 + elapsed * 25));
            t.vibration = Math.min(7.2, Math.round((1.2 + elapsed * 0.18) * 100) / 100);
            t.temperature = Math.min(92, Math.round((52 + elapsed * 1.2) * 10) / 10);
          }
        }

        // Scen 05: Unusual Network Traffic (OT DoS)
        if (scenId === 'scen-05') {
          if (asset.id === 'SWITCH_OT_01') {
            t.networkPacketRate = Math.min(9400, Math.round(850 + elapsed * 220));
          }
          if (asset.id === 'PLC_CORE_01') {
            t.plcCycleTime = Math.min(42.0, Math.round((12.5 + elapsed * 0.9) * 10) / 10);
          }
        }

        // Scen 06: Unauthorized Remote Control Attempt (Brute-Force HMI)
        if (scenId === 'scen-06' && asset.id === 'HMI_OPERATOR_01') {
          t.authFailures = Math.min(9, Math.floor(elapsed * 0.35));
          t.unauthorizedCommands = elapsed > 15 ? 2 : 0;
          t.unapprovedSources = elapsed > 4 ? 1 : 0;
        }

        // Scen 07: Mechanical Vibration Anomaly (Aurora Pattern)
        if (scenId === 'scen-07' && asset.id === 'PUMP_01') {
          t.vibration = Math.min(8.8, Math.round((1.2 + Math.pow(elapsed * 0.25, 1.6)) * 100) / 100);
          t.motorCurrent = Math.min(88, Math.round(44.5 + elapsed * 1.1));
          t.temperature = Math.min(86, Math.round((52.0 + elapsed * 0.9) * 10) / 10);
        }

        // Scen 08: Combined Cyber-Physical Incident (The Ultimate Threat)
        if (scenId === 'scen-08') {
          if (asset.id === 'PLC_CORE_01') {
            t.unauthorizedCommands = Math.min(24, Math.floor(elapsed * 0.5));
            t.plcCycleTime = Math.min(38.0, 12.8 + elapsed * 0.7);
            t.unapprovedSources = 1;
          }
          if (asset.id === 'TANK_101') {
            t.pressure = Math.min(134, Math.round((54.8 + elapsed * 2.2) * 10) / 10);
            t.liquidLevel = Math.min(96, Math.round((68.2 + elapsed * 0.9) * 10) / 10);
          }
          if (asset.id === 'PUMP_01') {
            t.speed = Math.min(3650, 2980 + elapsed * 20);
            t.vibration = Math.min(7.9, Math.round((1.25 + elapsed * 0.17) * 100) / 100);
            t.flowRate = Math.max(120, 642 - elapsed * 12); // Valve restricted upstream
          }
          if (asset.id === 'VALVE_201') {
            t.valveCommanded = 15;
            t.valvePosition = 15;
          }
        }
      }

      // Append to history buffer (cap at 60 points)
      asset.telemetryHistory.push({ ...t });
      if (asset.telemetryHistory.length > 60) {
        asset.telemetryHistory.shift();
      }
    });

    return this.assets;
  }
}
