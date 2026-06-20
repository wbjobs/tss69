import { useEffect, useRef } from 'react';

interface GaugeChartProps {
  value: number;
  min: number;
  max: number;
  label: string;
  unit: string;
  colorStops: { offset: number; color: string }[];
}

export default function GaugeChart({
  value,
  min,
  max,
  label,
  unit,
  colorStops,
}: GaugeChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const cx = w / 2;
    const cy = h * 0.55;
    const radius = Math.min(w, h) * 0.35;

    ctx.clearRect(0, 0, w, h);

    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const totalAngle = endAngle - startAngle;

    const clampedValue = Math.min(Math.max(value, min), max);
    const ratio = (clampedValue - min) / (max - min);
    const valueAngle = startAngle + totalAngle * ratio;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();

    const gradient = ctx.createConicGradient(startAngle, cx, cy);
    colorStops.forEach((stop) => {
      gradient.addColorStop(stop.offset, stop.color);
    });

    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, valueAngle);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(valueAngle);
    ctx.beginPath();
    ctx.moveTo(radius - 18, 0);
    ctx.lineTo(radius + 2, -4);
    ctx.lineTo(radius + 2, 4);
    ctx.closePath();
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#f1f5f9';
    ctx.font = `bold ${radius * 0.55}px "JetBrains Mono", "Fira Code", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(value.toFixed(2), cx, cy - 2);

    ctx.fillStyle = '#94a3b8';
    ctx.font = `${radius * 0.22}px "JetBrains Mono", "Fira Code", monospace`;
    ctx.fillText(unit, cx, cy + radius * 0.35);

    ctx.fillStyle = '#64748b';
    ctx.font = `${radius * 0.2}px system-ui, sans-serif`;
    ctx.fillText(label, cx, cy + radius * 0.65);

    const tickCount = 5;
    for (let i = 0; i <= tickCount; i++) {
      const angle = startAngle + (totalAngle * i) / tickCount;
      const tickValue = min + ((max - min) * i) / tickCount;
      const innerR = radius + 16;
      const outerR = radius + 22;
      const x1 = cx + Math.cos(angle) * innerR;
      const y1 = cy + Math.sin(angle) * innerR;
      const x2 = cx + Math.cos(angle) * outerR;
      const y2 = cy + Math.sin(angle) * outerR;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const labelR = radius + 32;
      const lx = cx + Math.cos(angle) * labelR;
      const ly = cy + Math.sin(angle) * labelR;
      ctx.fillStyle = '#64748b';
      ctx.font = `${9}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tickValue.toFixed(1), lx, ly);
    }
  }, [value, min, max, label, unit, colorStops]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
