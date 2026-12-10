import { AttackScenario } from '../types';

export const ATTACK_SCENARIOS: AttackScenario[] = [
  {
    id: 'scen-01',
    name: 'Normal Industrial Operation',
    title: 'Baseline Steady-State Telemetry',
    description: 'Continuous baseline monitoring under nominal physical conditions and deterministic network behavior. Demonstrates zero-false-positive operational integrity.',
    difficulty: 'EASY',
    category: 'PHYSICAL_ANOMALY',
    targetAssetId: 'PUMP_01',
    targetAssetName: 'PUMP_01 (High-Pressure Feed)',
    expectedBehavior: 'All physical measurements remain within standard operating margins. Modbus TCP traffic is deterministic without unauthenticated packets.',
    detectionDetails: 'Physics laws (Mass conservation & Pump Affinity) verified. Zero cyber violations detected.',
    mitigationGuidance: 'Maintain continuous surveillance baseline and periodic automated certificate rotation.',
    durationSeconds: 30,
    timeline: [
      { timeSec: 0, title: 'Simulation Synchronized', description: 'ICS baseline established across Purdue Layers 0 to 2.', stage: 'RECON' },
      { timeSec: 10, title: 'Laminar Flow Verification', description: 'Flow rate steady at ~620 GPM. Pressure balanced at 45 PSI.', stage: 'PROCESS_IMPACT' },
      { timeSec: 20, title: 'Network Determinism Check', description: 'Switch packet rate steady at ~850 pps. Zero dropped frames.', stage: 'ALARM_SUPPRESSION' }
    ]
  },
  {
    id: 'scen-02',
    name: 'Abnormal Pressure Surge',
    title: 'Downstream Relief Blockage & Overpressure',
    description: 'Downstream control valve is restricted while the primary feed pump continues operating at maximum speed, creating an escalating hydrostatic pressure surge in Vessel TANK_101.',
    difficulty: 'MEDIUM',
    category: 'PHYSICAL_ANOMALY',
    targetAssetId: 'TANK_101',
    targetAssetName: 'TANK_101 (Chemical Pressure Vessel)',
    expectedBehavior: 'Vessel pressure climbs above safe ASME 95 PSI threshold, triggering physical overpressure warning PR-02.',
    detectionDetails: 'Physics Rule PR-02 detects vessel pressure surge to 118 PSI. Cyber indicators remain nominal, confirming a purely physical/mechanical fault.',
    mitigationGuidance: 'Open Emergency Relief Valve VALVE_202 immediately, throttle PUMP_01 to standby speed (800 RPM), and inspect line check valves.',
    durationSeconds: 45,
    timeline: [
      { timeSec: 0, title: 'Valve Throttle Inception', description: 'Flow control valve VALVE_201 feedback pinches to 12% aperture.', stage: 'RECON' },
      { timeSec: 8, title: 'Fluid Backpressure Accumulation', description: 'Inflow exceeds outflow by 380 GPM. Tank liquid level rises rapidly.', stage: 'PROCESS_IMPACT' },
      { timeSec: 16, title: 'Pressure Boundary Breach', description: 'Internal pressure crosses 95 PSI critical threshold (112 PSI observed).', stage: 'CRITICAL_STATE' }
    ]
  },
  {
    id: 'scen-03',
    name: 'Sensor Value Manipulation (FDI)',
    title: 'False Data Injection Attack on Flow Sensor',
    description: 'Adversary intercepts 4-20mA sensor loop or injects false Modbus holding register telemetry. The operator HMI displays normal 580 GPM flow, but the physical pump is experiencing severe cavitation with near-zero actual fluid delivery.',
    difficulty: 'HARD',
    category: 'FDI_ATTACK',
    targetAssetId: 'PUMP_01',
    targetAssetName: 'PUMP_01 (High-Pressure Feed)',
    expectedBehavior: 'Physics-Aware engine cross-references shaft RPM, differential pressure, and motor current, exposing the mathematical impossibility of the reported flow.',
    detectionDetails: 'Rule PR-06 (Sensor Cross-Validation) and PR-01 flag that 3400 RPM with 110 PSI line backpressure cannot physically yield reported flow.',
    mitigationGuidance: 'Quarantine telemetry channel, switch PID loop to redundant secondary sensor, and dispatch field crew for direct analog multi-meter test.',
    durationSeconds: 50,
    timeline: [
      { timeSec: 0, title: 'Sensor Loop Interception', description: 'Man-in-the-middle device injects spoofed analog 14.2 mA signal.', stage: 'EXPLOIT' },
      { timeSec: 10, title: 'Physical Divergence Begins', description: 'Physical impeller slips into cavitation; genuine fluid throughput collapses.', stage: 'PROCESS_IMPACT' },
      { timeSec: 18, title: 'Physics-Aware Correlator Triggered', description: 'Mass-balance anomaly detected: Reported inflow contradicts tank level delta.', stage: 'CRITICAL_STATE' }
    ]
  },
  {
    id: 'scen-04',
    name: 'Unexpected PLC Command Injection',
    title: 'Rogue Modbus Setpoint Override (Stuxnet Pattern)',
    description: 'Adversary injects unauthorized Modbus FC16 function codes over TCP port 502 into PLC_CORE_01, overriding safety limit setpoints and commanding PUMP_01 into an overspeed condition (3800 RPM).',
    difficulty: 'HARD',
    category: 'CYBER_INTRUSION',
    targetAssetId: 'PLC_CORE_01',
    targetAssetName: 'PLC_CORE_01 (Siemens S7 Controller)',
    expectedBehavior: 'Cyber rule CR-01 detects unauthorized write commands from unapproved IP. Physics rule PR-03 subsequently flags high vibration.',
    detectionDetails: 'CR-01 flags 12 unauthorized Modbus writes. Combined risk escalates as physical motor RPM accelerates beyond rated design envelope.',
    mitigationGuidance: 'Engage software-defined network (SDN) port isolation on SWITCH_OT_01, toggle PLC hard key-switch to RUN mode, and restore ladder logic snapshot.',
    durationSeconds: 50,
    timeline: [
      { timeSec: 0, title: 'Rogue TCP Connection Opened', description: 'Unapproved IP 192.168.10.188 initiates Modbus handshake on port 502.', stage: 'RECON' },
      { timeSec: 7, title: 'Memory Register 40102 Overwrite', description: 'Motor maximum speed setpoint rewritten from 3000 to 3800 RPM.', stage: 'EXPLOIT' },
      { timeSec: 15, title: 'Rotor Overspeed & Harmonic Strain', description: 'Shaft RPM hits 3780 RPM. Vibration reaches critical 6.8 mm/s.', stage: 'CRITICAL_STATE' }
    ]
  },
  {
    id: 'scen-05',
    name: 'Unusual Network Traffic (OT DoS)',
    title: 'Industrial Ethernet Flooding & Port Scan',
    description: 'High-volume SYN flood and aggressive Modbus discovery scan targeting the supervisory OT switch. Causes command latency spikes and degrades real-time PLC telemetry cycles.',
    difficulty: 'MEDIUM',
    category: 'CYBER_INTRUSION',
    targetAssetId: 'SWITCH_OT_01',
    targetAssetName: 'SWITCH_OT_01 (Stratix 5700 Switch)',
    expectedBehavior: 'Packet volume surges from nominal 850 pps to over 8,500 pps. Rule CR-03 triggers high-priority alert.',
    detectionDetails: 'CR-03 detects 8,800 pps burst. PLC cycle time increases from 12 ms to 38 ms due to packet processing queue saturation.',
    mitigationGuidance: 'Activate Storm Control on switch port, block rogue IP at L2 firewall, and enforce ARP inspection.',
    durationSeconds: 40,
    timeline: [
      { timeSec: 0, title: 'SYN Scan Initiation', description: 'Automated OT scanner sweeps subnet 192.168.10.0/24.', stage: 'RECON' },
      { timeSec: 8, title: 'Broadcast Storm Amplification', description: 'Switch backplane saturated; packet rate hits 8,900 pps.', stage: 'EXPLOIT' },
      { timeSec: 16, title: 'PLC Cycle Time Degradation', description: 'PLC_CORE_01 cycle latency breaches 35 ms safety timing limit.', stage: 'PROCESS_IMPACT' }
    ]
  },
  {
    id: 'scen-06',
    name: 'Unauthorized Remote Control Attempt',
    title: 'HMI Credential Stuffing & Remote Session Takeover',
    description: 'Adversary uses stolen operator credentials to brute-force the SCADA HMI workstation via remote desktop / web interface, attempting to toggle manual override controls.',
    difficulty: 'MEDIUM',
    category: 'CYBER_INTRUSION',
    targetAssetId: 'HMI_OPERATOR_01',
    targetAssetName: 'HMI_OPERATOR_01 (Supervisory Console)',
    expectedBehavior: 'Cyber rule CR-04 detects rapid consecutive failed authentication attempts on operator workstation.',
    detectionDetails: 'CR-04 flags 7 failed login attempts within 15 seconds. Risk score rises to 76.',
    mitigationGuidance: 'Revoke compromised Active Directory / OT domain token, force MFA challenge, and terminate remote sessions.',
    durationSeconds: 40,
    timeline: [
      { timeSec: 0, title: 'External RDP Probe', description: 'Inbound session detected on port 3389 from DMZ gateway.', stage: 'RECON' },
      { timeSec: 6, title: 'Credential Stuffing Loop', description: 'Automated dictionary attack generates 7 failed authentication events.', stage: 'EXPLOIT' },
      { timeSec: 14, title: 'Account Lockout Triggered', description: 'VOLTGUARD IDS flags brute-force intrusion before command execution.', stage: 'CRITICAL_STATE' }
    ]
  },
  {
    id: 'scen-07',
    name: 'Mechanical Vibration Anomaly',
    title: 'Resonant Frequency Attack (Aurora Pattern)',
    description: 'Adversary manipulates variable frequency drive (VFD) switching frequency to deliberately match the mechanical natural resonant frequency of the motor and pump impeller assembly.',
    difficulty: 'HARD',
    category: 'PHYSICAL_ANOMALY',
    targetAssetId: 'PUMP_01',
    targetAssetName: 'PUMP_01 (High-Pressure Feed)',
    expectedBehavior: 'Shaft vibration accelerates into ISO Zone D (> 7.5 mm/s RMS) while speed remains near 3100 RPM.',
    detectionDetails: 'Rule PR-03 triggers critical mechanical fatigue alert. Physics model predicts bearing destruction in under 120 seconds.',
    mitigationGuidance: 'Initiate emergency deceleration to resonant skip band (below 2400 RPM) and inspect vibration spectrum analysis.',
    durationSeconds: 45,
    timeline: [
      { timeSec: 0, title: 'Frequency Modulation Attack', description: 'VFD output stepped into 48.5 Hz mechanical resonance window.', stage: 'EXPLOIT' },
      { timeSec: 9, title: 'Harmonic Amplification', description: 'Vibration escalates from 1.2 mm/s to 5.4 mm/s RMS (Zone C).', stage: 'PROCESS_IMPACT' },
      { timeSec: 18, title: 'Zone D Catastrophic Threshold', description: 'Rotor vibration hits 8.4 mm/s RMS. Severe bearing brinelling danger.', stage: 'CRITICAL_STATE' }
    ]
  },
  {
    id: 'scen-08',
    name: 'Combined Cyber-Physical Incident',
    title: 'Coordinated Multi-Stage Cyber-Physical Sabotage',
    description: 'The ultimate adversarial scenario: Attackers compromise PLC_CORE_01, spoof HMI telemetry to display normal pressure (60 PSI), while simultaneously throttling downstream valves and overspeeding PUMP_01. Real internal vessel pressure soars to 132 PSI.',
    difficulty: 'EXTREME',
    category: 'CYBER_PHYSICAL_SABOTAGE',
    targetAssetId: 'TANK_101',
    targetAssetName: 'TANK_101 & PLC_CORE_01',
    expectedBehavior: 'Only a physics-aware IDS can detect this attack! Cyber rules detect unauthorized writes; physics rules detect thermodynamic inconsistency between pump power and claimed tank state.',
    detectionDetails: 'Combined risk reaches 98/100. Simultaneous trigger of CR-01, PR-01, PR-02, and PR-06.',
    mitigationGuidance: 'Execute emergency physical SCADA islanding, open mechanical pressure relief line, trip electrical breaker to PUMP_01, and isolate PLC_CORE_01.',
    durationSeconds: 60,
    timeline: [
      { timeSec: 0, title: 'Stealth Infiltration & Rootkit', description: 'Adversary gains L1 fieldbus access, altering Modbus scan reply buffer.', stage: 'RECON' },
      { timeSec: 8, title: 'Dual Unauthorized Command Injection', description: 'PUMP_01 commanded to 3600 RPM; VALVE_201 restricted to 15%.', stage: 'EXPLOIT' },
      { timeSec: 16, title: 'Telemetry Spoofing Active', description: 'HMI displays forged nominal 55 PSI while vessel pressure climbs to 125 PSI.', stage: 'ALARM_SUPPRESSION' },
      { timeSec: 25, title: 'Physics-Aware Correlator Alarm', description: 'VOLTGUARD unmasks spoofing: Energy balance mathematically impossible! Full alert.', stage: 'CRITICAL_STATE' }
    ]
  }
];
