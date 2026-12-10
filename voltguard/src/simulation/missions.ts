import { LearningMission } from '../types';

export const INITIAL_MISSIONS: LearningMission[] = [
  {
    id: 'mis-01',
    number: '01',
    title: 'Purdue Model & ICS Architecture',
    subtitle: 'L0 Process to L3 Operations Foundations',
    objective: 'Demonstrate comprehension of industrial network segmentation and Purdue Enterprise Reference Architecture.',
    scenarioDescription: 'Industrial control systems rely on strict deterministic isolation between business IT and operational technology (OT) layers. As an OT Defense Analyst, you must categorize assets and assess communication boundaries.',
    xpReward: 150,
    difficulty: 'CADET',
    completed: false,
    questions: [
      {
        id: 'q1-1',
        prompt: 'At which Purdue Architecture level does direct physical electromechanical actuation occur (e.g. pumps, motors, valves)?',
        options: [
          'Level 3 (Manufacturing Operations)',
          'Level 2 (Supervisory SCADA HMI)',
          'Level 1 (Basic Controller / PLC)',
          'Level 0 (Physical Field Instrumentation & Actuators)'
        ],
        correctIndex: 3,
        explanation: 'Level 0 represents physical field equipment (transmitters, motors, valves, pumps) directly interacting with industrial processes.',
        hint: 'Think of where physical fluid or mechanical motion actually exists.'
      },
      {
        id: 'q1-2',
        prompt: 'Why is traditional IT antivirus software generally unsuitable for installation on real-time Level 1 PLC controllers?',
        options: [
          'PLCs run proprietary real-time operating systems (RTOS) and strict deterministic scan loops that cannot tolerate CPU latency or scanning overhead',
          'PLCs do not have IP addresses',
          'Industrial protocols do not use electrical signals',
          'Antivirus vendors do not support Windows'
        ],
        correctIndex: 0,
        explanation: 'PLCs operate under hard real-time deterministic constraints (e.g., 10-20 ms scan cycles). Unpredictable CPU spikes from IT agents can cause loss of safety control and catastrophic equipment trip.',
        hint: 'Consider the requirement for deterministic millisecond cycle times.'
      }
    ]
  },
  {
    id: 'mis-02',
    number: '02',
    title: 'Hydrostatic Pressure & Relief Physics',
    subtitle: 'ASME Boiler Limits and Hydraulic Containment',
    objective: 'Analyze physical sensor readings during pressure vessel throttling and distinguish nominal vs hazardous thresholds.',
    scenarioDescription: 'A telemetry alarm indicates pressure vessel TANK_101 has risen from 54 PSI to 98 PSI within 45 seconds while downstream flow control valve VALVE_201 position reported 12%.',
    xpReward: 250,
    difficulty: 'CADET',
    completed: false,
    questions: [
      {
        id: 'q2-1',
        prompt: 'Under the conservation of mass equation in a closed vessel (dLevel/dt = Inflow - Outflow), what physical outcome occurs when Inflow is 640 GPM and Outflow is restricted to 80 GPM?',
        options: [
          'Fluid level and vapor pressure will rapidly accumulate towards vessel design bursting limits',
          'Fluid temperature will immediately drop to freezing',
          'The pump will generate negative electrical power back to the grid',
          'Pressure will remain constant due to Boyle\'s law'
        ],
        correctIndex: 0,
        explanation: 'When fluid inflow exceeds outflow, the net mass accumulation increases liquid level and compresses vapor space, causing hydrostatic pressure to spike exponentially.',
        hint: 'Mass in is significantly greater than mass out in a sealed vessel.'
      },
      {
        id: 'q2-2',
        prompt: 'What is the immediate primary automated safety action when vessel pressure breaches the critical 95 PSI threshold?',
        options: [
          'Reboot the SCADA HMI server',
          'Energize Emergency Relief Valve VALVE_202 and throttle primary feed pump PUMP_01',
          'Increase pump speed to 4000 RPM to push fluid through',
          'Ignore the reading until maintenance logs arrive'
        ],
        correctIndex: 1,
        explanation: 'Actuating the emergency relief valve immediately vents overpressure to safe flare containment while derating the inflow source prevents catastrophic structural failure.',
        hint: 'You must relieve pressure and cut off the source of inflow.'
      }
    ]
  },
  {
    id: 'mis-03',
    number: '03',
    title: 'False Data Injection (FDI) vs Physical Fault',
    subtitle: 'Cross-Sensor Mathematical Validation',
    objective: 'Distinguish between genuine sensor hardware failure and sophisticated adversary telemetry spoofing.',
    scenarioDescription: 'An attacker intercepts the SCADA telemetry feed. The operator display shows normal 580 GPM flow, but the field pump motor current has surged to 88 Amps and vibration is in ISO Zone D (7.2 mm/s).',
    xpReward: 350,
    difficulty: 'SPECIALIST',
    completed: false,
    questions: [
      {
        id: 'q3-1',
        prompt: 'Why would an adversary spoof normal sensor telemetry during a cyber-physical attack (as seen in Stuxnet)?',
        options: [
          'To mask the unfolding physical sabotage from human operators and automated safety alarms while physical equipment suffers destructive damage',
          'To reduce their Internet bandwidth consumption',
          'Because Modbus protocol automatically encrypts all values',
          'To help the plant operators optimize efficiency'
        ],
        correctIndex: 0,
        explanation: 'By presenting fictitious nominal readings ("everything is normal"), attackers buy critical minutes or days of uninhibited physical degradation before operators or basic limit alarms notice.',
        hint: 'The attacker wants to delay operator intervention.'
      },
      {
        id: 'q3-2',
        prompt: 'How does VOLTGUARD\'s physics-aware engine expose this spoofing without relying solely on sensor values?',
        options: [
          'By checking if the sensor manufacturer warranty is active',
          'By calculating the physics-based correlation: high motor current + severe vibration + high head pressure mathematically contradicts steady flow',
          'By resetting the Windows registry',
          'By pinging the sensor with ICMP echo requests'
        ],
        correctIndex: 1,
        explanation: 'Physics awareness verifies thermodynamic and electromechanical energy balances. High motor power and extreme vibration cannot coexist with normal fluid dynamics unless physics laws are broken—revealing fake data.',
        hint: 'Energy conservation and physical cross-validation.'
      }
    ]
  },
  {
    id: 'mis-04',
    number: '04',
    title: 'Modbus Protocol & Command Injection',
    subtitle: 'Deep-Packet Inspection of Industrial Control Protocols',
    objective: 'Investigate unauthorized Modbus TCP function code injection targeting PLC memory registers.',
    scenarioDescription: 'Industrial IDS flagged 14 packets containing Modbus Function Code 0x10 (Write Multiple Registers) originating from an engineering workstation IP during unauthorized weekend hours.',
    xpReward: 400,
    difficulty: 'SPECIALIST',
    completed: false,
    questions: [
      {
        id: 'q4-1',
        prompt: 'Why is standard Modbus TCP inherently vulnerable to man-in-the-middle and command injection attacks?',
        options: [
          'Modbus TCP lacks native authentication, integrity checking, and encryption by design',
          'Modbus only works over analog dial-up modems',
          'Modbus uses 4096-bit RSA keys that are too slow',
          'Modbus packets can only be sent once per day'
        ],
        correctIndex: 0,
        explanation: 'Created in 1979 for isolated serial loops, Modbus was designed with zero security. Any entity capable of reaching TCP port 502 can read and write arbitrary holding registers.',
        hint: 'Legacy industrial protocols were created when networks were physically isolated air-gaps.'
      },
      {
        id: 'q4-2',
        prompt: 'What defensive control prevents unauthorized remote writes to PLC memory holding registers during active operation?',
        options: [
          'Turning the physical key switch on the PLC CPU to RUN mode (which hardware-locks ladder logic writes)',
          'Setting the monitor brightness to maximum',
          'Opening TCP port 502 to all external IP addresses',
          'Disabling all passwords on the SCADA server'
        ],
        correctIndex: 0,
        explanation: 'Turning the physical key-switch to RUN mechanically disconnects write circuitry to non-volatile ladder logic, blocking remote programming tampering even if the network is breached.',
        hint: 'A physical hardware control on the controller itself.'
      }
    ]
  },
  {
    id: 'mis-05',
    number: '05',
    title: 'Cyber-Physical Correlation Defense',
    subtitle: 'Unified Multi-Domain Risk Assessment',
    objective: 'Calculate combined cyber-physical risk scores and formulate appropriate defensible mitigation actions.',
    scenarioDescription: 'Network sensors detect a high-frequency packet flood on Switch Port 3 (Cyber Risk: 85) while physical pump vibration rises to 6.2 mm/s (Physics Risk: 70).',
    xpReward: 450,
    difficulty: 'COMMANDER',
    completed: false,
    questions: [
      {
        id: 'q5-1',
        prompt: 'Given Cyber Weight 0.50 and Physics Weight 0.50, what is the Combined Risk score under VOLTGUARD formula (85 * 0.5 + 70 * 0.5)?',
        options: [
          '55',
          '78 (rounded from 77.5)',
          '95',
          '35'
        ],
        correctIndex: 1,
        explanation: 'Combined Risk = (85 * 0.50) + (70 * 0.50) = 42.5 + 35.0 = 77.5 -> 78, placing the system into the CRITICAL incident tier.',
        hint: 'Calculate (0.5 * 85) + (0.5 * 70).'
      },
      {
        id: 'q5-2',
        prompt: 'Why is evaluating cyber and physical data together superior to monitoring either domain in isolation?',
        options: [
          'Because cyber alone misses zero-day physical attacks, while physics alone cannot differentiate between accidental wear and malicious intent',
          'Because it reduces the need for any firewall',
          'Because physical sensors do not require electricity',
          'Because cyber alerts never have false positives'
        ],
        correctIndex: 0,
        explanation: 'Cyber signals provide intent and entry vectors; physical signals verify actual process consequences. Together they eliminate blind spots and foil stealth attacks that fool either one alone.',
        hint: 'Holistic defense bridges intention with real-world impact.'
      }
    ]
  },
  {
    id: 'mis-06',
    number: '06',
    title: 'Simulated Incident Containment & Playbook',
    subtitle: 'Executing OT SOC Remediation Without Plant Outage',
    objective: 'Execute end-to-end incident containment: acknowledge, assign, isolate, and audit.',
    scenarioDescription: 'A verified critical incident on PLC_CORE_01 has compromised feed pump setpoints. The responder must contain the threat while preserving safety instrumented protection.',
    xpReward: 500,
    difficulty: 'COMMANDER',
    completed: false,
    questions: [
      {
        id: 'q6-1',
        prompt: 'What is the correct immediate containment order for an active cyber-physical intrusion on a supervisory controller?',
        options: [
          'Isolate asset communication / block remote commands -> Engage physical safety interlocks -> Verify physical parameters stabilize -> Capture audit snapshot',
          'Delete all SCADA server logs -> Unplug plant main power breaker -> Call media relations',
          'Reformat the hard drive without backup -> Walk away',
          'Send emails to all operators and wait 24 hours'
        ],
        correctIndex: 0,
        explanation: 'Standard OT incident containment prioritizes process safety: isolate the attack vector, verify safety interlocks maintain stable state, confirm physics return to baseline, and preserve evidence logs.',
        hint: 'Containment must preserve physical safety and operational stability.'
      }
    ]
  }
];

export const INITIAL_USER_PROGRESS = {
  xp: 350,
  level: 2,
  rankTitle: 'OT Security Specialist',
  completedMissions: [],
  achievements: [
    {
      id: 'ach-first-boot',
      name: 'First Defense Boot',
      description: 'Successfully initialized the VOLTGUARD Command Center.',
      icon: 'ShieldCheck',
      unlockedAt: Date.now() - 3600000
    },
    {
      id: 'ach-physics-observer',
      name: 'Physics Guardian',
      description: 'Calibrated industrial process bounds in the Physics Engine.',
      icon: 'Activity',
      unlockedAt: Date.now() - 1800000
    },
    {
      id: 'ach-stuxnet-buster',
      name: 'Stuxnet Sentinel',
      description: 'Successfully detected and neutralized a simulated PLC setpoint injection.',
      icon: 'Zap'
    },
    {
      id: 'ach-containment-master',
      name: 'Isolator Protocol',
      description: 'Executed simulated software isolation on a compromised industrial node.',
      icon: 'Lock'
    },
    {
      id: 'ach-mission-ace',
      name: 'Grand Commander',
      description: 'Completed all 6 cybersecurity training missions with distinction.',
      icon: 'Award'
    }
  ]
};
