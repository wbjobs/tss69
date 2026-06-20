import { traceRays } from './ray-tracer.js';
import type {
  AcousticsRequest,
  AcousticsResponse,
  HeatmapRequest,
  HeatmapResponse,
  SourceContribution,
} from '../../shared/types.js';

function splForEnergy(energy: number): number {
  const referenceEnergy = 1e-12;
  const intensityRatio = Math.max(energy, 1e-20) / referenceEnergy;
  return 50 + 10 * Math.log10(intensityRatio) * 0.5;
}

export function calculateAcoustics(req: AcousticsRequest): AcousticsResponse {
  const { walls, sources, listener, roomSize } = req;

  const sourcePower = 1e-6;
  let totalEnergy = 0;
  const allRays = [];
  const contributions: SourceContribution[] = [];
  let anyDirectBlocked = false;

  for (const src of sources) {
    const effectivePower = sourcePower * (src.volume ?? 1.0);
    const freqFactor = 1.0 - Math.min(0.6, Math.max(0, (src.frequency ?? 1000) - 100) / 10000 * 0.6);
    const power = effectivePower * freqFactor;

    const result = traceRays(
      src.position,
      listener.position,
      walls,
      roomSize,
      64,
      5,
      0.8,
      power
    );

    totalEnergy += result.totalEnergyAtListener;

    result.rays.forEach((r) => {
      allRays.push({ ...r, sourceId: src.id });
    });

    contributions.push({
      sourceId: src.id ?? 'unknown',
      spl: Math.round(splForEnergy(result.totalEnergyAtListener) * 100) / 100,
      directPathBlocked: result.directPathBlocked,
    });

    if (result.directPathBlocked) {
      anyDirectBlocked = true;
    }
  }

  const spl = splForEnergy(totalEnergy);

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

  const topRays = allRays
    .sort((a, b) => b.intensity - a.intensity)
    .slice(0, 30);

  return {
    rt60: Math.round(rt60 * 100) / 100,
    spl: Math.round(spl * 100) / 100,
    rays: topRays,
    directPathBlocked: anyDirectBlocked,
    sourceContributions: contributions,
  };
}

export function calculateHeatmap(req: HeatmapRequest): HeatmapResponse {
  const { walls, sources, listenerHeight, roomSize, resolution } = req;

  const xMin = -roomSize.width / 2 + 0.2;
  const xMax = roomSize.width / 2 - 0.2;
  const zMin = -roomSize.depth / 2 + 0.2;
  const zMax = roomSize.depth / 2 - 0.2;

  const cols = Math.max(4, Math.floor(resolution));
  const rows = Math.max(4, Math.floor(resolution * (zMax - zMin) / (xMax - xMin)));

  const dx = (xMax - xMin) / Math.max(1, cols - 1);
  const dz = (zMax - zMin) / Math.max(1, rows - 1);

  const sourcePower = 1e-6;
  const cells: number[] = [];
  let minSpl = Infinity;
  let maxSpl = -Infinity;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = xMin + c * dx;
      const z = zMin + r * dz;
      const listenerPos: [number, number, number] = [x, listenerHeight, z];

      let totalEnergy = 0;

      for (const src of sources) {
        const effectivePower = sourcePower * (src.volume ?? 1.0);
        const freqFactor = 1.0 - Math.min(0.6, Math.max(0, (src.frequency ?? 1000) - 100) / 10000 * 0.6);
        const power = effectivePower * freqFactor;

        const result = traceRays(
          src.position,
          listenerPos,
          walls,
          roomSize,
          16,
          3,
          0.8,
          power
        );

        totalEnergy += result.totalEnergyAtListener;
      }

      const cellSpl = splForEnergy(totalEnergy);
      cells.push(cellSpl);
      if (cellSpl < minSpl) minSpl = cellSpl;
      if (cellSpl > maxSpl) maxSpl = cellSpl;
    }
  }

  if (!isFinite(minSpl)) minSpl = 0;
  if (!isFinite(maxSpl)) maxSpl = 0;

  return {
    gridSize: { cols, rows },
    bounds: { xMin, xMax, zMin, zMax },
    cells,
    minSpl: Math.round(minSpl * 10) / 10,
    maxSpl: Math.round(maxSpl * 10) / 10,
  };
}
