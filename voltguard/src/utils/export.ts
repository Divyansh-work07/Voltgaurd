import { AnomalyEvent, IndustrialAsset, SecurityIncident } from '../types';

export function exportTelemetryToCSV(assets: IndustrialAsset[]) {
  const headers = [
    'Timestamp',
    'Asset ID',
    'Asset Name',
    'Purdue Level',
    'Temperature (C)',
    'Pressure (PSI)',
    'Vibration (mm/s)',
    'Speed (RPM)',
    'Flow Rate (GPM)',
    'Valve Position (%)',
    'Liquid Level (%)',
    'Motor Current (A)',
    'Packet Rate (pps)',
    'Unauthorized Cmds',
    'PLC Cycle (ms)',
    'Risk Score',
    'Status'
  ];

  const rows: string[] = [headers.join(',')];

  assets.forEach(asset => {
    asset.telemetryHistory.forEach(t => {
      const dateStr = new Date(t.timestamp).toISOString();
      const row = [
        dateStr,
        `"${asset.id}"`,
        `"${asset.name}"`,
        `"${asset.purdueLevel}"`,
        t.temperature.toFixed(1),
        t.pressure.toFixed(1),
        t.vibration.toFixed(2),
        t.speed,
        t.flowRate.toFixed(1),
        t.valvePosition.toFixed(1),
        t.liquidLevel.toFixed(1),
        t.motorCurrent.toFixed(1),
        t.networkPacketRate,
        t.unauthorizedCommands,
        t.plcCycleTime.toFixed(1),
        asset.riskScore,
        `"${asset.status}"`
      ];
      rows.push(row.join(','));
    });
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.join('\n'));
  const link = document.createElement('a');
  link.setAttribute('href', csvContent);
  link.setAttribute('download', `VOLTGUARD_Telemetry_Export_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportIncidentsToCSV(incidents: SecurityIncident[]) {
  const headers = [
    'Incident ID',
    'Title',
    'Severity',
    'Status',
    'Affected Asset',
    'Detection Rule',
    'Risk Score',
    'Cyber Risk',
    'Physics Risk',
    'Assigned Responder',
    'Timestamp',
    'Mitigation Summary'
  ];

  const rows: string[] = [headers.join(',')];

  incidents.forEach(inc => {
    const dateStr = new Date(inc.timestamp).toISOString();
    const row = [
      `"${inc.id}"`,
      `"${inc.title}"`,
      `"${inc.severity}"`,
      `"${inc.status}"`,
      `"${inc.affectedAssetName}"`,
      `"${inc.detectedByRule}"`,
      inc.riskScore,
      inc.cyberRiskScore,
      inc.physicsRiskScore,
      `"${inc.assignedResponder}"`,
      dateStr,
      `"${inc.mitigationSteps[0] || 'N/A'}"`
    ];
    rows.push(row.join(','));
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.join('\n'));
  const link = document.createElement('a');
  link.setAttribute('href', csvContent);
  link.setAttribute('download', `VOLTGUARD_Incidents_Log_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function triggerPrintReport() {
  window.print();
}
