import React, { useState, useMemo } from 'react';
import { TelemetryReading } from '../types';

interface TelemetryChartProps {
  data: TelemetryReading[];
  assetName: string;
  height?: number;
  thresholds?: {
    warning?: number;
    critical?: number;
    label?: string;
  };
}

type MetricKey = 'pressure' | 'temperature' | 'flowRate' | 'speed' | 'vibration' | 'networkPacketRate';

interface MetricConfig {
  key: MetricKey;
  label: string;
  unit: string;
  color: string;
  gradientFrom: string;
  min: number;
  max: number;
  warningThreshold?: number;
  criticalThreshold?: number;
}

const METRICS: MetricConfig[] = [
  { key: 'pressure', label: 'Pressure', unit: 'PSI', color: '#00f2fe', gradientFrom: 'rgba(0, 242, 254, 0.25)', min: 0, max: 150, warningThreshold: 80, criticalThreshold: 95 },
  { key: 'flowRate', label: 'Flow Rate', unit: 'GPM', color: '#38bdf8', gradientFrom: 'rgba(56, 189, 248, 0.2)', min: 0, max: 800 },
  { key: 'vibration', label: 'Vibration', unit: 'mm/s', color: '#f59e0b', gradientFrom: 'rgba(245, 158, 11, 0.25)', min: 0, max: 10, warningThreshold: 4.5, criticalThreshold: 7.0 },
  { key: 'temperature', label: 'Temperature', unit: '°C', color: '#ef4444', gradientFrom: 'rgba(239, 68, 68, 0.2)', min: 20, max: 100, warningThreshold: 75, criticalThreshold: 90 },
  { key: 'speed', label: 'Shaft Speed', unit: 'RPM', color: '#a855f7', gradientFrom: 'rgba(168, 85, 247, 0.2)', min: 0, max: 4000, criticalThreshold: 3600 },
  { key: 'networkPacketRate', label: 'Network Rate', unit: 'pps', color: '#10b981', gradientFrom: 'rgba(16, 185, 129, 0.2)', min: 0, max: 10000, criticalThreshold: 5000 }
];

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  data,
  assetName,
  height = 240
}) => {
  const [selectedMetricKey, setSelectedMetricKey] = useState<MetricKey>('pressure');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const activeMetric = METRICS.find(m => m.key === selectedMetricKey) || METRICS[0];

  const points = useMemo(() => {
    if (!data || data.length === 0) return [];
    return data.slice(-35); // Keep last 35 points for clear presentation
  }, [data]);

  // Dimensions
  const svgWidth = 800;
  const svgHeight = height;
  const padding = { top: 25, right: 30, bottom: 30, left: 55 };
  const graphWidth = svgWidth - padding.left - padding.right;
  const graphHeight = svgHeight - padding.top - padding.bottom;

  // Auto-scale or use configured min/max
  const { minVal, maxVal } = useMemo(() => {
    if (points.length === 0) return { minVal: activeMetric.min, maxVal: activeMetric.max };
    const values = points.map(p => Number(p[activeMetric.key]) || 0);
    const dynamicMin = Math.min(...values);
    const dynamicMax = Math.max(...values);
    const floor = Math.min(activeMetric.min, dynamicMin * 0.9);
    const ceil = Math.max(activeMetric.max, dynamicMax * 1.1);
    return { minVal: Math.max(0, Math.floor(floor)), maxVal: Math.ceil(ceil) };
  }, [points, activeMetric]);

  const getY = (val: number) => {
    const clamped = Math.max(minVal, Math.min(maxVal, val));
    const ratio = (clamped - minVal) / (maxVal - minVal || 1);
    return padding.top + graphHeight * (1 - ratio);
  };

  const getX = (index: number) => {
    if (points.length <= 1) return padding.left;
    return padding.left + (index / (points.length - 1)) * graphWidth;
  };

  // Build SVG path
  const pathD = useMemo(() => {
    if (points.length === 0) return '';
    return points.reduce((acc, point, idx) => {
      const x = getX(idx);
      const y = getY(Number(point[activeMetric.key]) || 0);
      return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
    }, '');
  }, [points, activeMetric, minVal, maxVal]);

  const areaD = useMemo(() => {
    if (points.length === 0) return '';
    const bottomY = getY(minVal);
    const firstX = getX(0);
    const lastX = getX(points.length - 1);
    return `${pathD} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  }, [pathD, points, minVal]);

  const latestVal = points.length > 0 ? Number(points[points.length - 1][activeMetric.key]) || 0 : 0;

  return (
    <div className="w-full bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 backdrop-blur-md shadow-lg flex flex-col">
      {/* Chart Header & Metric Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase">
            PHYSICAL TELEMETRY STREAM • {assetName}
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-slate-100">
              {latestVal.toFixed(activeMetric.key === 'vibration' ? 2 : 1)}
            </span>
            <span className="text-xs font-mono text-cyan-400 font-semibold">{activeMetric.unit}</span>
            <span className="text-[11px] font-mono text-slate-400">({activeMetric.label})</span>
          </div>
        </div>

        {/* Metric Switcher Pills */}
        <div className="flex flex-wrap gap-1">
          {METRICS.map(m => (
            <button
              key={m.key}
              onClick={() => setSelectedMetricKey(m.key)}
              className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                selectedMetricKey === m.key
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(0,242,254,0.2)]'
                  : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Chart Graphic */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto overflow-visible select-none"
          onMouseLeave={() => setHoverIndex(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * svgWidth;
            if (relX >= padding.left && relX <= padding.left + graphWidth && points.length > 1) {
              const idx = Math.round(((relX - padding.left) / graphWidth) * (points.length - 1));
              setHoverIndex(idx);
            }
          }}
        >
          <defs>
            <linearGradient id={`grad-${activeMetric.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={activeMetric.color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={activeMetric.color} stopOpacity="0.0" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1.0].map(ratio => {
            const val = minVal + (maxVal - minVal) * (1 - ratio);
            const y = padding.top + graphHeight * ratio;
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={padding.left + graphWidth}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                  textAnchor="end"
                >
                  {val.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Critical Threshold line */}
          {activeMetric.criticalThreshold && activeMetric.criticalThreshold <= maxVal && (
            <g>
              <line
                x1={padding.left}
                y1={getY(activeMetric.criticalThreshold)}
                x2={padding.left + graphWidth}
                y2={getY(activeMetric.criticalThreshold)}
                stroke="#ff0055"
                strokeDasharray="6 3"
                strokeWidth="1.5"
              />
              <text
                x={padding.left + graphWidth - 4}
                y={getY(activeMetric.criticalThreshold) - 5}
                fill="#ff0055"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="end"
              >
                CRITICAL LIMIT: {activeMetric.criticalThreshold} {activeMetric.unit}
              </text>
            </g>
          )}

          {/* Warning Threshold line */}
          {activeMetric.warningThreshold && activeMetric.warningThreshold <= maxVal && (
            <g>
              <line
                x1={padding.left}
                y1={getY(activeMetric.warningThreshold)}
                x2={padding.left + graphWidth}
                y2={getY(activeMetric.warningThreshold)}
                stroke="#f59e0b"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            </g>
          )}

          {/* Filled Gradient Area */}
          <path d={areaD} fill={`url(#grad-${activeMetric.key})`} />

          {/* Main Telemetry Curve */}
          <path
            d={pathD}
            fill="none"
            stroke={activeMetric.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
          />

          {/* Data Points */}
          {points.map((pt, idx) => (
            <circle
              key={idx}
              cx={getX(idx)}
              cy={getY(Number(pt[activeMetric.key]) || 0)}
              r={idx === points.length - 1 ? 4 : 2}
              fill={activeMetric.color}
              stroke="#060810"
              strokeWidth="1.5"
            />
          ))}

          {/* Hover Crosshair */}
          {hoverIndex !== null && points[hoverIndex] && (
            <g>
              <line
                x1={getX(hoverIndex)}
                y1={padding.top}
                x2={getX(hoverIndex)}
                y2={padding.top + graphHeight}
                stroke="#ffffff"
                strokeDasharray="2 2"
                strokeWidth="1"
              />
              <circle
                cx={getX(hoverIndex)}
                cy={getY(Number(points[hoverIndex][activeMetric.key]) || 0)}
                r="5"
                fill="#ffffff"
                stroke={activeMetric.color}
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoverIndex !== null && points[hoverIndex] && (
          <div
            className="absolute top-2 pointer-events-none px-2.5 py-1.5 bg-slate-900/95 border border-cyan-500/40 rounded text-xs font-mono shadow-xl"
            style={{
              left: `${(hoverIndex / (points.length - 1)) * 80 + 10}%`,
              transform: 'translateX(-50%)'
            }}
          >
            <div className="text-slate-400 text-[10px]">
              {new Date(points[hoverIndex].timestamp).toLocaleTimeString()}
            </div>
            <div className="text-slate-100 font-bold">
              {Number(points[hoverIndex][activeMetric.key]).toFixed(1)} {activeMetric.unit}
            </div>
          </div>
        )}
      </div>

      {/* Footer Status */}
      <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Real-time sampling rate: 1000ms</span>
        </div>
        <div>Historical buffer: {points.length} frames</div>
      </div>
    </div>
  );
};
