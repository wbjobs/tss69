import { traceRays } from './ray-tracer.js';
import type { AcousticsRequest, AcousticsResponse } from '../../shared/types.js';

// Acoustics calculation service
export function calculateAcoustics(req: AcousticsRequest): AcousticsResponse {
  const { walls, source, listener, roomSize } = req;

  const sourcePower = 1e-6;

  const result = traceRays(
    source.position,
    listener.position,
    walls,
    roomSize,
    128,
    6,
    0.8,
    sourcePower
  );

  const referenceEnergy = 1e-12;
  const intensityRatio = Math.max(result.totalEnergyAtListener, 1e-20) / referenceEnergy;
  const spl = 50 + 10 * Math.log10(intensityRatio) * 0.5;

  const volume = Math.abs(roomSize.width * roomSize.height * roomSize.depth);

  const roomSurfaces = [
    { area: Math.abs(roomSize.width * roomSize.height), absorption: 0.05 },
    { area: Math.abs(roomSize.width * roomSize.height), absorption: 0.05 },
    { area: Math.abs(roomSize.width * roomSize.depth), absorption: 0.05 },
    { area: Math.abs(roomSize.width * roomSize.depth), absorption: 0.05 },
    { area: Math.abs(roomSize.height * roomSize.depth), absorption: 0.05 },
    { area: Math.abs(roomSize.height * roomSize.depth), absorption: 0.05 },
  ];

  let totalAbsorption = roomSurfaces.reduce((sum, s) => sum + s.area * s.absorption, 0);

  for (const wall of walls) {
    const [sx, sy, sz] = wall.size;
    const surfaceArea = 2 * (Math.abs(sx * sy) + Math.abs(sy * sz) + Math.abs(sx * sz));
    totalAbsorption += surfaceArea * Math.max(0, Math.min(1, wall.absorptionCoeff));
  }

  let rt60 = 0;
  if (totalAbsorption > 0 && volume > 0) {
    rt60 = (0.161 * volume) / totalAbsorption;
  }
  rt60 = Math.max(0, rt60);

  const topRays = result.rays
    .sort((a, b) => b.intensity - a.intensity)
    .slice(0, 20);

  return {
    rt60: Math.round(rt60 * 100) / 100,
    spl: Math.round(spl * 100) / 100,
    rays: topRays,
    directPathBlocked: result.directPathBlocked,
  };
}
