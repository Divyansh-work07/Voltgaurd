import React, { createContext, useContext, useEffect, useRef, useState, useMemo } from 'react';
import {
  IndustrialAsset,
  AnomalyDetectionRule,
  AnomalyEvent,
  SecurityIncident,
  AttackScenario,
  LearningMission,
  UserProgress,
  SystemSettingsConfig,
  IncidentStatus
} from '../types';
import { SimulationEngine } from '../simulation/engine';
import { DetectionEngine, DEFAULT_DETECTION_RULES } from '../detection/engine';
import { ATTACK_SCENARIOS } from '../simulation/scenarios';
import { INITIAL_MISSIONS, INITIAL_USER_PROGRESS } from '../simulation/missions';
import { sound } from '../utils/audio';

const SETTINGS_STORAGE_KEY = 'voltguard_settings_v1';
const PROGRESS_STORAGE_KEY = 'voltguard_progress_v1';

const DEFAULT_SETTINGS: SystemSettingsConfig = {
  simulationSpeed: 1.0,
  cyberWeight: 0.50,
  physicsWeight: 0.50,
  soundEnabled: true,
  soundVolume: 0.35,
  animationIntensity: 'FULL',
  reducedMotion: false,
  themeAccent: 'CYAN',
  alertThresholdSensitivity: 'BALANCED',
  autoContainOnCritical: false
};

interface SimulationContextValue {
  assets: IndustrialAsset[];
  selectedAssetId: string | null;
  selectedAsset: IndustrialAsset | null;
  selectAsset: (id: string | null) => void;
  // Anomaly & Detection
  rules: AnomalyDetectionRule[];
  events: AnomalyEvent[];
  overallRiskScore: number;
  cyberRisk: number;
  physicsRisk: number;
  toggleRule: (id: string, enabled: boolean) => void;
  updateRuleThreshold: (id: string, val: number) => void;
  // Incidents
  incidents: SecurityIncident[];
  updateIncidentStatus: (incidentId: string, status: IncidentStatus) => void;
  assignIncident: (incidentId: string, responder: string) => void;
  addIncidentNote: (incidentId: string, note: string) => void;
  isolateAssetSimulation: (assetId: string, isolate: boolean) => void;
  blockAssetCommands: (assetId: string, block: boolean) => void;
  // Simulation Controls
  isRunning: boolean;
  togglePause: () => void;
  setSpeed: (speed: number) => void;
  speed: number;
  resetSimulation: () => void;
  // Scenarios
  scenarios: AttackScenario[];
  activeScenario: AttackScenario | null;
  scenarioElapsed: number;
  startScenario: (scen: AttackScenario) => void;
  resetScenario: () => void;
  // Missions & XP
  missions: LearningMission[];
  userProgress: UserProgress;
  submitMissionAnswer: (missionId: string, answers: Record<string, number>) => { score: number; passed: boolean; xpGained: number };
  // Settings
  settings: SystemSettingsConfig;
  updateSettings: (newSettings: Partial<SystemSettingsConfig>) => void;
  resetSettings: () => void;
  // Audio
  playSound: (type: 'click' | 'tab' | 'alert' | 'alarm' | 'success' | 'contain') => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load persisted settings
  const [settings, setSettings] = useState<SystemSettingsConfig>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Load persisted user progress
  const [userProgress, setUserProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      return saved ? { ...INITIAL_USER_PROGRESS, ...JSON.parse(saved) } : INITIAL_USER_PROGRESS;
    } catch {
      return INITIAL_USER_PROGRESS;
    }
  });

  // Instances
  const simEngineRef = useRef<SimulationEngine>(new SimulationEngine());
  const detEngineRef = useRef<DetectionEngine>(new DetectionEngine());

  // State
  const [assets, setAssets] = useState<IndustrialAsset[]>(() => simEngineRef.current.getAssets());
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>('PUMP_01');
  const [rules, setRules] = useState<AnomalyDetectionRule[]>(() => detEngineRef.current.getRules());
  const [events, setEvents] = useState<AnomalyEvent[]>([]);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [overallRiskScore, setOverallRiskScore] = useState<number>(6);
  const [cyberRisk, setCyberRisk] = useState<number>(5);
  const [physicsRisk, setPhysicsRisk] = useState<number>(7);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [speed, setSpeedState] = useState<number>(settings.simulationSpeed);
  const [activeScenario, setActiveScenario] = useState<AttackScenario | null>(null);
  const [scenarioElapsed, setScenarioElapsed] = useState<number>(0);
  const [missions, setMissions] = useState<LearningMission[]>(INITIAL_MISSIONS);

  // Sync audio engine settings
  useEffect(() => {
    sound.setEnabled(settings.soundEnabled);
    sound.setVolume(settings.soundVolume);
  }, [settings.soundEnabled, settings.soundVolume]);

  const playSound = (type: 'click' | 'tab' | 'alert' | 'alarm' | 'success' | 'contain') => {
    switch (type) {
      case 'click': sound.playClick(); break;
      case 'tab': sound.playTab(); break;
      case 'alert': sound.playAlert(); break;
      case 'alarm': sound.playCriticalAlarm(); break;
      case 'success': sound.playSuccess(); break;
      case 'contain': sound.playContain(); break;
    }
  };

  // Main simulation tick loop
  useEffect(() => {
    const intervalMs = Math.max(200, Math.floor(1000 / speed));
    const timer = setInterval(() => {
      if (!simEngineRef.current.isRunning()) {
        return;
      }
      const updatedAssets = simEngineRef.current.tick(settings);
      setScenarioElapsed(simEngineRef.current.getScenarioElapsed());

      // Evaluate IDS detection
      const evaluation = detEngineRef.current.evaluate(updatedAssets, settings);
      setAssets(evaluation.updatedAssets);
      setOverallRiskScore(evaluation.overallRiskScore);
      setCyberRisk(evaluation.cyberRisk);
      setPhysicsRisk(evaluation.physicsRisk);

      // Handle new anomaly events
      if (evaluation.events.length > 0) {
        setEvents(prev => {
          const combined = [...evaluation.events, ...prev];
          return combined.slice(0, 50); // keep recent 50
        });

        // Check if a critical event warrants a new or escalated Incident
        evaluation.events.forEach(evt => {
          if (evt.severity === 'CRITICAL' || evt.severity === 'HIGH') {
            setIncidents(prevIncidents => {
              const existing = prevIncidents.find(inc => inc.affectedAssetId === evt.assetId && inc.status !== 'RESOLVED');
              if (existing) {
                // Update existing incident
                return prevIncidents.map(inc => inc.id === existing.id ? {
                  ...inc,
                  riskScore: Math.max(inc.riskScore, evt.riskScore),
                  severity: evt.severity,
                  timestamp: Date.now()
                } : inc);
              } else {
                // Sound alarm for new critical incident
                if (evt.severity === 'CRITICAL') {
                  sound.playCriticalAlarm();
                } else {
                  sound.playAlert();
                }
                const newInc: SecurityIncident = {
                  id: `INC-OT-${Math.floor(1000 + Math.random() * 9000)}`,
                  title: `${evt.ruleCode}: ${evt.ruleName}`,
                  description: evt.details,
                  severity: evt.severity,
                  status: 'NEW',
                  affectedAssetId: evt.assetId,
                  affectedAssetName: evt.assetName,
                  timestamp: Date.now(),
                  detectedByRule: evt.ruleCode,
                  riskScore: evt.riskScore,
                  cyberRiskScore: evt.type === 'CYBER' ? evt.riskScore : Math.round(evt.riskScore * 0.4),
                  physicsRiskScore: evt.type === 'PHYSICS' ? evt.riskScore : Math.round(evt.riskScore * 0.4),
                  assignedResponder: 'Unassigned',
                  mitigationSteps: [evt.recommendedAction, 'Quarantine Purdue L1 interface if abnormal command persists.'],
                  analystNotes: [`Automated IDS correlation triggered at ${new Date().toLocaleTimeString()}.`],
                  auditHistory: [
                    {
                      timestamp: Date.now(),
                      user: 'VOLTGUARD_IDS_CORE',
                      action: 'INCIDENT_CREATED',
                      details: `Incident automatically opened from rule ${evt.ruleCode} on ${evt.assetName}.`
                    }
                  ],
                  evidenceData: {
                    expected: evt.expectedValue,
                    observed: evt.observedValue,
                    confidence: evt.confidence
                  }
                };

                // Auto-contain if enabled in settings
                if (settings.autoContainOnCritical && evt.severity === 'CRITICAL') {
                  simEngineRef.current.isolateAsset(evt.assetId, true);
                  newInc.status = 'CONTAINED';
                  newInc.auditHistory.push({
                    timestamp: Date.now(),
                    user: 'AUTO_CONTAINMENT_ENGINE',
                    action: 'ASSET_ISOLATED',
                    details: `Automated zero-trust containment isolated ${evt.assetName}.`
                  });
                }

                return [newInc, ...prevIncidents];
              }
            });
          }
        });
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [speed, settings]);

  const selectAsset = (id: string | null) => {
    setSelectedAssetId(id);
    if (id) playSound('click');
  };

  const selectedAsset = useMemo(() => {
    return assets.find(a => a.id === selectedAssetId) || null;
  }, [assets, selectedAssetId]);

  const togglePause = () => {
    const next = !isRunning;
    setIsRunning(next);
    simEngineRef.current.setPaused(!next);
    playSound('click');
  };

  const setSpeed = (newSpeed: number) => {
    setSpeedState(newSpeed);
    simEngineRef.current.setSpeed(newSpeed);
    playSound('click');
  };

  const resetSimulation = () => {
    simEngineRef.current.resetScenario();
    detEngineRef.current.resetCooldowns();
    setActiveScenario(null);
    setScenarioElapsed(0);
    setEvents([]);
    setIncidents([]);
    setAssets(simEngineRef.current.getAssets());
    playSound('click');
  };

  const startScenario = (scen: AttackScenario) => {
    simEngineRef.current.startScenario(scen);
    setActiveScenario(scen);
    setScenarioElapsed(0);
    playSound('alarm');
  };

  const resetScenario = () => {
    simEngineRef.current.resetScenario();
    detEngineRef.current.resetCooldowns();
    setActiveScenario(null);
    setScenarioElapsed(0);
    playSound('click');
  };

  const toggleRule = (id: string, enabled: boolean) => {
    detEngineRef.current.toggleRule(id, enabled);
    setRules([...detEngineRef.current.getRules()]);
    playSound('click');
  };

  const updateRuleThreshold = (id: string, val: number) => {
    detEngineRef.current.updateRuleThreshold(id, val);
    setRules([...detEngineRef.current.getRules()]);
  };

  // Incident workflows
  const updateIncidentStatus = (incidentId: string, status: IncidentStatus) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        const entry = {
          timestamp: Date.now(),
          user: 'OT_SOC_OPERATOR',
          action: `STATUS_CHANGED_TO_${status}`,
          details: `Incident status updated to ${status}.`
        };
        return {
          ...inc,
          status,
          auditHistory: [entry, ...inc.auditHistory]
        };
      }
      return inc;
    }));
    playSound('tab');
  };

  const assignIncident = (incidentId: string, responder: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return {
          ...inc,
          assignedResponder: responder,
          status: inc.status === 'NEW' ? 'INVESTIGATING' : inc.status,
          auditHistory: [
            {
              timestamp: Date.now(),
              user: 'OT_SOC_SUPERVISOR',
              action: 'RESPONDER_ASSIGNED',
              details: `Incident assigned to ${responder}.`
            },
            ...inc.auditHistory
          ]
        };
      }
      return inc;
    }));
    playSound('click');
  };

  const addIncidentNote = (incidentId: string, note: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return {
          ...inc,
          analystNotes: [note, ...inc.analystNotes],
          auditHistory: [
            {
              timestamp: Date.now(),
              user: 'OT_SOC_OPERATOR',
              action: 'ANALYST_NOTE_ADDED',
              details: note
            },
            ...inc.auditHistory
          ]
        };
      }
      return inc;
    }));
    playSound('click');
  };

  const isolateAssetSimulation = (assetId: string, isolate: boolean) => {
    simEngineRef.current.isolateAsset(assetId, isolate);
    setAssets([...simEngineRef.current.getAssets()]);
    playSound('contain');
    // Log in audit if associated with active incident
    setIncidents(prev => prev.map(inc => {
      if (inc.affectedAssetId === assetId) {
        return {
          ...inc,
          status: isolate ? 'CONTAINED' : inc.status,
          isSimulatedIsolated: isolate,
          auditHistory: [
            {
              timestamp: Date.now(),
              user: 'VOLTGUARD_ACTIVE_DEFENSE',
              action: isolate ? 'ASSET_NETWORK_ISOLATED' : 'ASSET_NETWORK_RECONNECTED',
              details: `Simulated software-defined containment ${isolate ? 'quarantined' : 'restored'} field asset ${assetId}.`
            },
            ...inc.auditHistory
          ]
        };
      }
      return inc;
    }));
  };

  const blockAssetCommands = (assetId: string, block: boolean) => {
    simEngineRef.current.blockCommands(assetId, block);
    setAssets([...simEngineRef.current.getAssets()]);
    playSound('contain');
  };

  // Learning Missions logic
  const submitMissionAnswer = (missionId: string, userAnswers: Record<string, number>) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission) return { score: 0, passed: false, xpGained: 0 };

    let correctCount = 0;
    mission.questions.forEach(q => {
      if (userAnswers[q.id] === q.correctIndex) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / mission.questions.length) * 100);
    const passed = score >= 70;
    const xpGained = passed ? mission.xpReward : 25;

    if (passed) {
      playSound('success');
      setMissions(prev => prev.map(m => m.id === missionId ? { ...m, completed: true, score } : m));
      setUserProgress(prev => {
        const newXp = prev.xp + xpGained;
        const newLevel = Math.floor(newXp / 300) + 1;
        let rankTitle = prev.rankTitle;
        if (newLevel >= 4) rankTitle = 'OT Cyber Defense Commander';
        else if (newLevel >= 3) rankTitle = 'Lead ICS Security Architect';
        else if (newLevel >= 2) rankTitle = 'OT Incident Responder';

        const updated = {
          ...prev,
          xp: newXp,
          level: newLevel,
          rankTitle,
          completedMissions: prev.completedMissions.includes(missionId)
            ? prev.completedMissions
            : [...prev.completedMissions, missionId]
        };
        try {
          localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(updated));
        } catch {}
        return updated;
      });
    } else {
      playSound('alert');
    }

    return { score, passed, xpGained };
  };

  const updateSettings = (newSettings: Partial<SystemSettingsConfig>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      if (updated.simulationSpeed !== speed) {
        setSpeedState(updated.simulationSpeed);
        simEngineRef.current.setSpeed(updated.simulationSpeed);
      }
      return updated;
    });
    playSound('click');
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
    } catch {}
    playSound('click');
  };

  return (
    <SimulationContext.Provider
      value={{
        assets,
        selectedAssetId,
        selectedAsset,
        selectAsset,
        rules,
        events,
        overallRiskScore,
        cyberRisk,
        physicsRisk,
        toggleRule,
        updateRuleThreshold,
        incidents,
        updateIncidentStatus,
        assignIncident,
        addIncidentNote,
        isolateAssetSimulation,
        blockAssetCommands,
        isRunning,
        togglePause,
        setSpeed,
        speed,
        resetSimulation,
        scenarios: ATTACK_SCENARIOS,
        activeScenario,
        scenarioElapsed,
        startScenario,
        resetScenario,
        missions,
        userProgress,
        submitMissionAnswer,
        settings,
        updateSettings,
        resetSettings,
        playSound
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
};
