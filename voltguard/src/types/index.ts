export type AssetStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'OFFLINE' | 'ISOLATED';
export type AssetType = 'PUMP' | 'TANK' | 'VALVE' | 'PLC' | 'SWITCH' | 'HMI' | 'TURBINE';
export type PurdueLevel = 'L0_PROCESS' | 'L1_CONTROL' | 'L2_SUPERVISORY' | 'L3_OPERATIONS';

export interface TelemetryReading {
  timestamp: number;
  // Physical variables
  temperature: number; // °C
  pressure: number;    // PSI
  vibration: number;   // mm/s RMS
  speed: number;       // RPM
  flowRate: number;    // GPM
  valvePosition: number; // %
  valveCommanded: number; // %
  liquidLevel: number; // %
  motorCurrent: number; // Amps
  frequency: number;   // Hz
  // Cyber variables
  networkPacketRate: number; // pps
  authFailures: number;
  unauthorizedCommands: number;
  plcCycleTime: number; // ms
  plcWriteRate: number; // B/s
  activeConnections: number;
  /** Count of simulated unapproved source IPs/MACs on the OT segment */
  unapprovedSources?: number;
}

export interface IndustrialAsset {
  id: string;
  name: string;
  type: AssetType;
  purdueLevel: PurdueLevel;
  zone: string;
  ipAddress: string;
  macAddress: string;
  status: AssetStatus;
  health: number; // 0 - 100
  riskScore: number; // 0 - 100
  cyberRisk: number; // 0 - 100
  physicsRisk: number; // 0 - 100
  telemetry: TelemetryReading;
  telemetryHistory: TelemetryReading[];
  firmwareVersion: string;
  lastSeen: number;
  isIsolated: boolean;
  commandsBlocked: boolean;
  position3D: [number, number, number]; // [x, y, z] for 3D world
  description: string;
  nominalSpecs: {
    maxPressure?: number;
    maxTemp?: number;
    maxVibration?: number;
    nominalRpm?: number;
    nominalFlow?: number;
  };
}

export type RuleType = 'PHYSICS' | 'CYBER' | 'COMBINED';
export type Severity = 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AnomalyDetectionRule {
  id: string;
  code: string;
  name: string;
  type: RuleType;
  severity: Severity;
  description: string;
  explanation: string;
  enabled: boolean;
  thresholdValue: number;
  actualDeviation?: number;
  recommendedAction: string;
}

export interface AnomalyEvent {
  id: string;
  timestamp: number;
  ruleId: string;
  ruleCode: string;
  ruleName: string;
  type: RuleType;
  severity: Severity;
  assetId: string;
  assetName: string;
  expectedValue: string;
  observedValue: string;
  riskScore: number;
  confidence: number;
  details: string;
  recommendedAction: string;
  acknowledged: boolean;
}

export type IncidentStatus = 'NEW' | 'INVESTIGATING' | 'CONTAINED' | 'RESOLVED';

export interface IncidentAuditEntry {
  timestamp: number;
  user: string;
  action: string;
  details: string;
}

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  status: IncidentStatus;
  affectedAssetId: string;
  affectedAssetName: string;
  timestamp: number;
  detectedByRule: string;
  riskScore: number;
  cyberRiskScore: number;
  physicsRiskScore: number;
  assignedResponder: string;
  mitigationSteps: string[];
  analystNotes: string[];
  auditHistory: IncidentAuditEntry[];
  evidenceData: Record<string, any>;
  isSimulatedIsolated?: boolean;
}

export interface AttackScenario {
  id: string;
  name: string;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXTREME';
  targetAssetId: string;
  targetAssetName: string;
  category: 'PHYSICAL_ANOMALY' | 'CYBER_INTRUSION' | 'FDI_ATTACK' | 'CYBER_PHYSICAL_SABOTAGE';
  expectedBehavior: string;
  detectionDetails: string;
  mitigationGuidance: string;
  durationSeconds: number;
  timeline: {
    timeSec: number;
    title: string;
    description: string;
    stage: 'RECON' | 'EXPLOIT' | 'PROCESS_IMPACT' | 'ALARM_SUPPRESSION' | 'CRITICAL_STATE';
  }[];
}

export interface LearningMission {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  objective: string;
  scenarioDescription: string;
  xpReward: number;
  difficulty: 'CADET' | 'SPECIALIST' | 'COMMANDER';
  completed: boolean;
  score?: number;
  questions: {
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    hint: string;
  }[];
}

export interface UserProgress {
  xp: number;
  level: number;
  rankTitle: string;
  completedMissions: string[];
  achievements: {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlockedAt?: number;
  }[];
}

export interface SystemSettingsConfig {
  simulationSpeed: number; // 0.5x, 1x, 2x, 5x
  cyberWeight: number; // 0.0 - 1.0
  physicsWeight: number; // 0.0 - 1.0
  soundEnabled: boolean;
  soundVolume: number; // 0.0 - 1.0
  animationIntensity: 'FULL' | 'REDUCED' | 'MINIMAL';
  reducedMotion: boolean;
  themeAccent: 'CYAN' | 'VIOLET' | 'AMBER' | 'EMERALD';
  alertThresholdSensitivity: 'LOW' | 'BALANCED' | 'HIGH';
  autoContainOnCritical: boolean;
}
