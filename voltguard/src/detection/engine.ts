import { AnomalyDetectionRule, AnomalyEvent, IndustrialAsset, SystemSettingsConfig } from '../types';
import { PhysicsEngine } from '../physics/models';

export const DEFAULT_DETECTION_RULES: AnomalyDetectionRule[] = [
  // Physics Rules
  {
    id: 'rule-pr-01',
    code: 'PR-01',
    name: 'Pump Affinity & Flow Discrepancy',
    type: 'PHYSICS',
    severity: 'HIGH',
    description: 'Detects divergence between pump shaft RPM and downstream measured flow rate beyond hydraulic tolerance.',
    explanation: 'Pump affinity laws dictate that volumetric flow rate is directly proportional to rotational shaft speed under steady head pressure. A deviation indicates physical cavitation, pipe failure, or False Data Injection (FDI).',
    enabled: true,
    thresholdValue: 120, // max GPM deviation
    recommendedAction: 'Verify physical differential pressure transmitters, check suction strainer for cavitating blockage, and inspect SCADA flow sensor loop for telemetry hijacking.'
  },
  {
    id: 'rule-pr-02',
    code: 'PR-02',
    name: 'Vessel Hydrostatic Overpressure Hazard',
    type: 'PHYSICS',
    severity: 'CRITICAL',
    description: 'Flags internal vessel pressure exceeding ASME boiler and pressure vessel code safety thresholds.',
    explanation: 'Pressure accumulation exceeding 95 PSI violates structural safety margins and risks rupture disc burst or catastrophic vessel failure.',
    enabled: true,
    thresholdValue: 95.0, // PSI
    recommendedAction: 'Trigger emergency blowdown valve, throttle primary feed pump PUMP_01, and dispatch field technician to inspect mechanical relief valve.'
  },
  {
    id: 'rule-pr-03',
    code: 'PR-03',
    name: 'Mechanical Harmonic Vibration Anomaly',
    type: 'PHYSICS',
    severity: 'HIGH',
    description: 'Monitors RMS vibration velocity against ISO 10816-3 industrial machinery damage limits.',
    explanation: 'Vibrations above 4.5 mm/s RMS cause rapid bearing fatigue. Sustained cycling can indicate an Aurora-style resonance attack or severe mechanical misalignment.',
    enabled: true,
    thresholdValue: 4.5, // mm/s
    recommendedAction: 'Engage variable frequency drive (VFD) trip sequence, prevent operation in critical resonance bands, and inspect rotor bearing temperature.'
  },
  {
    id: 'rule-pr-04',
    code: 'PR-04',
    name: 'Valve Actuator Position Divergence',
    type: 'PHYSICS',
    severity: 'MEDIUM',
    description: 'Checks whether valve actuator feedback matches PLC commanded setpoint within time constant.',
    explanation: 'A discrepancy exceeding 8% indicates mechanical binding, pneumatic line loss, or a stealth attack where the attacker fakes normal position while driving valve closed.',
    enabled: true,
    thresholdValue: 8.0, // % error
    recommendedAction: 'Check 4-20mA positioner current loop, verify pneumatic air supply, and cross-reference with upstream line pressure differentials.'
  },
  {
    id: 'rule-pr-05',
    code: 'PR-05',
    name: 'Motor Thermal Overheat vs Current',
    type: 'PHYSICS',
    severity: 'MEDIUM',
    description: 'Compares stator temperature against expected Joule heating curve (I^2 * R).',
    explanation: 'Motor winding temperature exceeding calculated limits indicates ventilation shroud obstruction, rotor lock, or continuous high-slip operation.',
    enabled: true,
    thresholdValue: 80.0, // °C
    recommendedAction: 'Reduce motor load current, initiate auxiliary cooling fan, and verify thermal overload relay calibration.'
  },
  {
    id: 'rule-pr-06',
    code: 'PR-06',
    name: 'Sensor Cross-Validation Conflict (FDI Detection)',
    type: 'PHYSICS',
    severity: 'CRITICAL',
    description: 'Identifies physically impossible sensor combinations indicative of False Data Injection attacks.',
    explanation: 'Correlates fluid flow, pressure drop, and motor RPM. Conflicting measurements violate conservation of mass and indicate adversary telemetry spoofing.',
    enabled: true,
    thresholdValue: 1.0,
    recommendedAction: 'Switch control loop to backup physical instrumentation, quarantine HMI telemetry feed, and verify sensor analog loops.'
  },

  // Cybersecurity Rules
  {
    id: 'rule-cr-01',
    code: 'CR-01',
    name: 'Unauthorized Modbus PLC Memory Write',
    type: 'CYBER',
    severity: 'CRITICAL',
    description: 'Detects unauthorized Modbus FC16 (Write Multiple Holding Registers) targeting safety setpoints.',
    explanation: 'Modbus TCP write requests from unauthenticated IP addresses or outside authorized maintenance windows violate OT security policy.',
    enabled: true,
    thresholdValue: 1.0,
    recommendedAction: 'Block unauthorized source IP at industrial firewall, place PLC in RUN mode with physical key-switch lock, and review engineering audit log.'
  },
  {
    id: 'rule-cr-02',
    code: 'CR-02',
    name: 'Rogue PLC Operating Mode Transition',
    type: 'CYBER',
    severity: 'CRITICAL',
    description: 'Detects remote PLC CPU mode change to STOP or PROGRAM state.',
    explanation: 'Remote mode changes halt industrial safety logic loops, leaving physical processes unmonitored and vulnerable to runaway conditions.',
    enabled: true,
    thresholdValue: 1.0,
    recommendedAction: 'Immediately force PLC back to RUN mode via physical key switch, inspect firmware integrity hash, and disconnect remote engineering VPN.'
  },
  {
    id: 'rule-cr-03',
    code: 'CR-03',
    name: 'Industrial Ethernet Packet Rate Surge (DoS / Scan)',
    type: 'CYBER',
    severity: 'HIGH',
    description: 'Detects sudden packet volume spikes on OT VLAN exceeding normal deterministic baselines.',
    explanation: 'ICS networks are strictly deterministic. Sudden bursts of >5000 pps indicate active network scanning, ARP spoofing, or denial-of-service flooding.',
    enabled: true,
    thresholdValue: 4500, // pps
    recommendedAction: 'Enable broadcast storm control on Cisco Stratix switch, isolate offending switch port, and verify PLC cycle time.'
  },
  {
    id: 'rule-cr-04',
    code: 'CR-04',
    name: 'HMI Brute-Force Authentication Attempt',
    type: 'CYBER',
    severity: 'HIGH',
    description: 'Monitors failed operator login attempts on supervisory SCADA HMI consoles.',
    explanation: 'Multiple rapid authentication failures suggest automated dictionary attacks targeting operator credentials.',
    enabled: true,
    thresholdValue: 3, // attempts
    recommendedAction: 'Lock target operator account, force multi-factor authentication token reset, and cross-reference access logs with physical badge swipes.'
  },
  {
    id: 'rule-cr-05',
    code: 'CR-05',
    name: 'High-Frequency Command Injection Burst',
    type: 'CYBER',
    severity: 'HIGH',
    description: 'Detects abnormal rate of write commands sent to actuators within a short time window.',
    explanation: 'Rapid oscillation commands (e.g., valve cycling or rapid pump start/stop) aim to inflict accelerated physical wear on mechanical infrastructure.',
    enabled: true,
    thresholdValue: 8, // commands per minute
    recommendedAction: 'Enable command rate-limiting on OT gateway, enforce dual-operator authorization for setpoint changes, and inspect actuator wear.'
  },
  {
    id: 'rule-cr-06',
    code: 'CR-06',
    name: 'Unapproved MAC / IP on Purdue Layer 1',
    type: 'CYBER',
    severity: 'CRITICAL',
    description: 'Detects unknown MAC address transmitting on fieldbus or control network.',
    explanation: 'Unauthorized hardware plugged into control cabinets or field switches allows adversaries to execute man-in-the-middle attacks on OT protocols.',
    enabled: true,
    thresholdValue: 1.0,
    recommendedAction: 'Enable 802.1X port security on managed switch, shut down compromised physical switch port, and dispatch physical security.'
  }
];

export class DetectionEngine {
  private rules: AnomalyDetectionRule[];
  private lastFired = new Map<string, number>();
  private cooldownMs = 8000;

  constructor(rules: AnomalyDetectionRule[] = DEFAULT_DETECTION_RULES) {
    this.rules = [...rules];
  }

  public resetCooldowns() {
    this.lastFired.clear();
  }

  private dedupe(events: AnomalyEvent[]): AnomalyEvent[] {
    const now = Date.now();
    const kept: AnomalyEvent[] = [];
    const seenThisTick = new Set<string>();
    for (const event of events) {
      const key = `${event.assetId}:${event.ruleCode}`;
      if (seenThisTick.has(key)) continue;
      seenThisTick.add(key);
      const last = this.lastFired.get(key) ?? 0;
      if (now - last < this.cooldownMs) continue;
      this.lastFired.set(key, now);
      kept.push(event);
    }
    return kept;
  }

  public getRules(): AnomalyDetectionRule[] {
    return this.rules;
  }

  public toggleRule(ruleId: string, enabled: boolean) {
    const r = this.rules.find(x => x.id === ruleId);
    if (r) r.enabled = enabled;
  }

  public updateRuleThreshold(ruleId: string, threshold: number) {
    const r = this.rules.find(x => x.id === ruleId);
    if (r) r.thresholdValue = threshold;
  }

  /**
   * Evaluates all assets against enabled detection rules and computes
   * combined cyber-physical risk scores.
   */
  public evaluate(
    assets: IndustrialAsset[],
    settings: SystemSettingsConfig
  ): {
    events: AnomalyEvent[];
    updatedAssets: IndustrialAsset[];
    overallRiskScore: number;
    cyberRisk: number;
    physicsRisk: number;
  } {
    const events: AnomalyEvent[] = [];
    let totalCyberRisk = 0;
    let totalPhysicsRisk = 0;
    const scale =
      settings.alertThresholdSensitivity === 'HIGH' ? 0.82 : settings.alertThresholdSensitivity === 'LOW' ? 1.2 : 1;
    const activeRules = this.rules.map(r => ({
      ...r,
      thresholdValue: Number((r.thresholdValue * scale).toFixed(3))
    }));

    const updatedAssets = assets.map(asset => {
      let assetCyberRisk = 0;
      let assetPhysicsRisk = 0;
      const t = asset.telemetry;

      // ==========================================
      // PHYSICS RULE EVALUATION
      // ==========================================

      // PR-01: Pump Affinity & Flow Discrepancy
      const pr01 = activeRules.find(
  r => r.code === 'PR-01' && r.enabled
);
      if (pr01 && (asset.type === 'PUMP' || asset.id === 'PUMP_01' || asset.id === 'PUMP_02')) {
        const expectedFlow = PhysicsEngine.calculateExpectedPumpFlow(t.speed, t.pressure, asset.nominalSpecs.nominalRpm, asset.nominalSpecs.nominalFlow);
        const diff = Math.abs(t.flowRate - expectedFlow);
        if (diff > pr01.thresholdValue && t.speed > 500) {
          assetPhysicsRisk = Math.max(assetPhysicsRisk, 75);
          events.push({
            id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: Date.now(),
            ruleId: pr01.id,
            ruleCode: pr01.code,
            ruleName: pr01.name,
            type: 'PHYSICS',
            severity: 'HIGH',
            assetId: asset.id,
            assetName: asset.name,
            expectedValue: `${expectedFlow.toFixed(1)} GPM (based on ${t.speed} RPM)`,
            observedValue: `${t.flowRate.toFixed(1)} GPM (Delta: ${diff.toFixed(1)} GPM)`,
            riskScore: 78,
            confidence: 0.92,
            details: `Severe deviation between pump speed (${t.speed} RPM) and measured flow (${t.flowRate} GPM). Expected ~${expectedFlow.toFixed(0)} GPM under affinity law curve.`,
            recommendedAction: pr01.recommendedAction,
            acknowledged: false
          });
        }
      }
          const pr02 = activeRules.find(
      r => r.code === 'PR-02' && r.enabled
    );
      // PR-02: Vessel Hydrostatic Overpressure Hazard
      
      if (pr02 && (asset.type === 'TANK' || t.pressure > 80)) {
        if (t.pressure > pr02.thresholdValue) {
          const risk = Math.min(100, Math.round(70 + (t.pressure - pr02.thresholdValue) * 1.5));
          assetPhysicsRisk = Math.max(assetPhysicsRisk, risk);
          events.push({
            id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: Date.now(),
            ruleId: pr02.id,
            ruleCode: pr02.code,
            ruleName: pr02.name,
            type: 'PHYSICS',
            severity: 'CRITICAL',
            assetId: asset.id,
            assetName: asset.name,
            expectedValue: `< ${pr02.thresholdValue} PSI (ASME standard limit)`,
            observedValue: `${t.pressure.toFixed(1)} PSI`,
            riskScore: risk,
            confidence: 0.98,
            details: `Internal vessel pressure has reached ${t.pressure.toFixed(1)} PSI, exceeding critical safety cutoff threshold of ${pr02.thresholdValue} PSI. Structural failure imminent.`,
            recommendedAction: pr02.recommendedAction,
            acknowledged: false
          });
        }
      }

      // PR-03: Harmonic Mechanical Vibration Anomaly
      const pr03 = activeRules.find(r => r.code === 'PR-03' && r.enabled)
      if (pr03 && (asset.type === 'PUMP' || asset.type === 'TURBINE')) {
        const vibEvaluation = PhysicsEngine.evaluateVibrationSeverity(t.vibration);
        if (t.vibration > pr03.thresholdValue) {
          const risk = Math.min(100, Math.round(60 + (t.vibration - pr03.thresholdValue) * 8));
          assetPhysicsRisk = Math.max(assetPhysicsRisk, risk);
          events.push({
            id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: Date.now(),
            ruleId: pr03.id,
            ruleCode: pr03.code,
            ruleName: pr03.name,
            type: 'PHYSICS',
            severity: vibEvaluation.severity === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
            assetId: asset.id,
            assetName: asset.name,
            expectedValue: `< ${pr03.thresholdValue} mm/s RMS (ISO 10816 Zone A/B)`,
            observedValue: `${t.vibration.toFixed(2)} mm/s RMS (Zone ${vibEvaluation.zone})`,
            riskScore: risk,
            confidence: 0.95,
            details: `Rotor shaft vibration velocity at ${t.vibration.toFixed(2)} mm/s RMS indicates severe mechanical resonance or bearing fatigue.`,
            recommendedAction: pr03.recommendedAction,
            acknowledged: false
          });
        }
      }

      // PR-04: Valve Actuator Position Divergence
      const pr04 = activeRules.find(r => r.code === 'PR-04' && r.enabled);
      if (pr04 && asset.type === 'VALVE') {
        const tracking = PhysicsEngine.calculateValveTrackingError(t.valveCommanded, t.valvePosition);
        if (tracking.isDiscrepancy) {
          const risk = tracking.isCritical ? 80 : 55;
          assetPhysicsRisk = Math.max(assetPhysicsRisk, risk);
          events.push({
            id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: Date.now(),
            ruleId: pr04.id,
            ruleCode: pr04.code,
            ruleName: pr04.name,
            type: 'PHYSICS',
            severity: tracking.isCritical ? 'HIGH' : 'MEDIUM',
            assetId: asset.id,
            assetName: asset.name,
            expectedValue: `${t.valveCommanded.toFixed(1)}% (Commanded setpoint)`,
            observedValue: `${t.valvePosition.toFixed(1)}% (Actuator feedback)`,
            riskScore: risk,
            confidence: 0.91,
            details: `Actuator position error of ${tracking.errorPercent}% between PLC command and physical positioner. Possible stem jamming or signal hijacking.`,
            recommendedAction: pr04.recommendedAction,
            acknowledged: false
          });
        }
      }

      // PR-05: Motor Thermal Overheat
      const pr05 = activeRules.find(r => r.code === 'PR-05' && r.enabled);
      if (pr05 && t.temperature > pr05.thresholdValue) {
        const risk = Math.min(100, Math.round(50 + (t.temperature - pr05.thresholdValue) * 2));
        assetPhysicsRisk = Math.max(assetPhysicsRisk, risk);
        events.push({
          id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          timestamp: Date.now(),
          ruleId: pr05.id,
          ruleCode: pr05.code,
          ruleName: pr05.name,
          type: 'PHYSICS',
          severity: t.temperature > 90 ? 'CRITICAL' : 'MEDIUM',
          assetId: asset.id,
          assetName: asset.name,
          expectedValue: `< ${pr05.thresholdValue}°C`,
          observedValue: `${t.temperature.toFixed(1)}°C`,
          riskScore: risk,
          confidence: 0.88,
          details: `Operating temperature is ${t.temperature.toFixed(1)}°C, exceeding thermal envelope.`,
          recommendedAction: pr05.recommendedAction,
          acknowledged: false
        });
      }

      // PR-06: Sensor Cross-Validation (FDI)
      const pr06 = activeRules.find(r => r.code === 'PR-06' && r.enabled);
      if (pr06 && asset.type === 'PUMP') {
        const consistency = PhysicsEngine.evaluateSensorConsistency(t.speed, t.valvePosition, t.pressure, t.flowRate);
        if (!consistency.isConsistent) {
          assetPhysicsRisk = Math.max(assetPhysicsRisk, 88);
          events.push({
            id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: Date.now(),
            ruleId: pr06.id,
            ruleCode: pr06.code,
            ruleName: pr06.name,
            type: 'PHYSICS',
            severity: 'CRITICAL',
            assetId: asset.id,
            assetName: asset.name,
            expectedValue: 'Physical Mass/Pressure Balance Consistency',
            observedValue: 'Thermodynamic Inconsistency (FDI Signature)',
            riskScore: 90,
            confidence: consistency.confidence,
            details: consistency.explanation,
            recommendedAction: pr06.recommendedAction,
            acknowledged: false
          });
        }
      }

      // ==========================================
      // CYBERSECURITY RULE EVALUATION
      // ==========================================

      // CR-01: Unauthorized PLC Write
      const cr01 = activeRules.find(r => r.code === 'CR-01' && r.enabled);
      if (cr01 && t.unauthorizedCommands > 0) {
        assetCyberRisk = Math.max(assetCyberRisk, 85);
        events.push({
          id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          timestamp: Date.now(),
          ruleId: cr01.id,
          ruleCode: cr01.code,
          ruleName: cr01.name,
          type: 'CYBER',
          severity: 'CRITICAL',
          assetId: asset.id,
          assetName: asset.name,
          expectedValue: '0 Unauthorized Modbus FC16 Writes',
          observedValue: `${t.unauthorizedCommands} Unauthorized Command Packets`,
          riskScore: 88,
          confidence: 0.97,
          details: `Detected unauthorized Modbus holding register write attempts to ${asset.name} from unapproved IP address.`,
          recommendedAction: cr01.recommendedAction,
          acknowledged: false
        });
      }

      // CR-02: Rogue PLC Mode Transition
      const cr02 = activeRules.find(r => r.code === 'CR-02' && r.enabled);
      if (cr02 && (asset.type === 'PLC' && t.plcCycleTime > 35)) {
        assetCyberRisk = Math.max(assetCyberRisk, 82);
        events.push({
          id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          timestamp: Date.now(),
          ruleId: cr02.id,
          ruleCode: cr02.code,
          ruleName: cr02.name,
          type: 'CYBER',
          severity: 'CRITICAL',
          assetId: asset.id,
          assetName: asset.name,
          expectedValue: 'Nominal Cycle Time < 20 ms',
          observedValue: `${t.plcCycleTime.toFixed(1)} ms Cycle Time Lag`,
          riskScore: 84,
          confidence: 0.93,
          details: `Controller cycle time degradation indicates unexpected background process execution or tampered firmware scan loop.`,
          recommendedAction: cr02.recommendedAction,
          acknowledged: false
        });
      }

      // CR-03: Industrial Ethernet Packet Rate Surge
      const cr03 = activeRules.find(r => r.code === 'CR-03' && r.enabled);
      if (cr03 && t.networkPacketRate > cr03.thresholdValue) {
        const risk = Math.min(100, Math.round(60 + (t.networkPacketRate - cr03.thresholdValue) / 100));
        assetCyberRisk = Math.max(assetCyberRisk, risk);
        events.push({
          id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          timestamp: Date.now(),
          ruleId: cr03.id,
          ruleCode: cr03.code,
          ruleName: cr03.name,
          type: 'CYBER',
          severity: 'HIGH',
          assetId: asset.id,
          assetName: asset.name,
          expectedValue: `< ${cr03.thresholdValue} pps baseline`,
          observedValue: `${t.networkPacketRate} pps`,
          riskScore: risk,
          confidence: 0.94,
          details: `Network traffic burst of ${t.networkPacketRate} pps detected on OT interface. Potential DoS attack or aggressive port scan.`,
          recommendedAction: cr03.recommendedAction,
          acknowledged: false
        });
      }

      // CR-04: HMI Brute-Force Auth Failures
      const cr04 = activeRules.find(r => r.code === 'CR-04' && r.enabled);
      if (cr04 && t.authFailures >= cr04.thresholdValue) {
        assetCyberRisk = Math.max(assetCyberRisk, 75);
        events.push({
          id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          timestamp: Date.now(),
          ruleId: cr04.id,
          ruleCode: cr04.code,
          ruleName: cr04.name,
          type: 'CYBER',
          severity: 'HIGH',
          assetId: asset.id,
          assetName: asset.name,
          expectedValue: `< ${cr04.thresholdValue} failed auth attempts`,
          observedValue: `${t.authFailures} failed login attempts`,
          riskScore: 76,
          confidence: 0.99,
          details: `Repeated failed authentication attempts on supervisory node. Brute-force credential stuffing suspected.`,
          recommendedAction: cr04.recommendedAction,
          acknowledged: false
        });
      }

      // CR-05: High-frequency command injection
      const cr05 = activeRules.find(r => r.code === 'CR-05' && r.enabled);
      if (cr05 && t.unauthorizedCommands >= cr05.thresholdValue) {
        assetCyberRisk = Math.max(assetCyberRisk, 80);
        events.push({
          id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
          ruleId: cr05.id,
          ruleCode: cr05.code,
          ruleName: cr05.name,
          type: 'CYBER',
          severity: 'HIGH',
          assetId: asset.id,
          assetName: asset.name,
          expectedValue: `< ${cr05.thresholdValue} unapproved writes / window`,
          observedValue: `${t.unauthorizedCommands} unapproved command packets`,
          riskScore: 80,
          confidence: 0.9,
          details: `Command frequency on ${asset.name} exceeds the configured OT write-rate policy.`,
          recommendedAction: cr05.recommendedAction,
          acknowledged: false
        });
      }

      // CR-06: Unapproved MAC / IP on simulated Purdue L1
      const cr06 = activeRules.find(r => r.code === 'CR-06' && r.enabled);
      if (cr06 && (t.unapprovedSources ?? 0) >= cr06.thresholdValue) {
        assetCyberRisk = Math.max(assetCyberRisk, 90);
        events.push({
          id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
          ruleId: cr06.id,
          ruleCode: cr06.code,
          ruleName: cr06.name,
          type: 'CYBER',
          severity: 'CRITICAL',
          assetId: asset.id,
          assetName: asset.name,
          expectedValue: '0 unapproved simulated endpoints',
          observedValue: `${t.unapprovedSources} unapproved source(s)`,
          riskScore: 91,
          confidence: 0.95,
          details: `Simulated unapproved endpoint appeared on the OT segment associated with ${asset.name}. This is in-app inventory only.`,
          recommendedAction: cr06.recommendedAction,
          acknowledged: false
        });
      }

      // ==========================================
      // COMBINED RISK CALCULATION
      // ==========================================
      // Combined Risk = Cyber Risk * Cyber Weight + Physics Risk * Physics Weight
      const combinedRisk = Math.min(
        100,
        Math.round(assetCyberRisk * settings.cyberWeight + assetPhysicsRisk * settings.physicsWeight)
      );

      // Determine asset status based on combined risk & isolation
      let status = asset.status;
      if (asset.isIsolated) {
        status = 'ISOLATED';
      } else if (combinedRisk >= 75) {
        status = 'CRITICAL';
      } else if (combinedRisk >= 40) {
        status = 'WARNING';
      } else {
        status = 'HEALTHY';
      }

      const health = Math.max(0, 100 - combinedRisk);

      totalCyberRisk = Math.max(totalCyberRisk, assetCyberRisk);
      totalPhysicsRisk = Math.max(totalPhysicsRisk, assetPhysicsRisk);

      return {
        ...asset,
        status,
        health,
        cyberRisk: assetCyberRisk,
        physicsRisk: assetPhysicsRisk,
        riskScore: combinedRisk
      };
    });

    const overallRiskScore = Math.min(
      100,
      Math.round(totalCyberRisk * settings.cyberWeight + totalPhysicsRisk * settings.physicsWeight)
    );

    return {
      events: this.dedupe(events),
      updatedAssets,
      overallRiskScore,
      cyberRisk: totalCyberRisk,
      physicsRisk: totalPhysicsRisk
    };
  }
}
