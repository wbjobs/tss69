import type { WallData, RayResult } from '../../shared/types.js';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface RayHit {
  point: Vec3;
  normal: Vec3;
  distance: number;
  absorptionCoeff: number;
}

function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function scale(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function length(v: Vec3): number {
  return Math.sqrt(Math.max(dot(v, v), 0));
}

function normalize(v: Vec3): Vec3 {
  const l = length(v);
  if (l < 1e-10) return { x: 0, y: 0, z: 0 };
  return scale(v, 1 / l);
}

function reflect(dir: Vec3, normal: Vec3): Vec3 {
  const d = dot(dir, normal);
  return sub(dir, scale(normal, 2 * d));
}

interface AABBHit {
  distance: number;
  normal: Vec3;
}

function rayAABBIntersect(
  origin: Vec3,
  dir: Vec3,
  boxMin: Vec3,
  boxMax: Vec3
): AABBHit | null {
  let tMin = -Infinity;
  let tMax = Infinity;
  let normalMin: Vec3 = { x: 0, y: 0, z: 0 };
  let normalMax: Vec3 = { x: 0, y: 0, z: 0 };

  for (const axis of ['x', 'y', 'z'] as const) {
    const o = origin[axis];
    const d = dir[axis];
    const bMin = boxMin[axis];
    const bMax = boxMax[axis];

    if (Math.abs(d) < 1e-10) {
      if (o < bMin || o > bMax) return null;
    } else {
      let t1 = (bMin - o) / d;
      let t2 = (bMax - o) / d;
      let n1: Vec3 = { x: 0, y: 0, z: 0 };
      let n2: Vec3 = { x: 0, y: 0, z: 0 };
      n1[axis] = d > 0 ? -1 : 1;
      n2[axis] = d > 0 ? 1 : -1;

      if (t1 > t2) {
        const tmpT = t1;
        t1 = t2;
        t2 = tmpT;
        const tmpN = n1;
        n1 = n2;
        n2 = tmpN;
      }

      if (t1 > tMin) {
        tMin = t1;
        normalMin = { ...n1 };
      }
      if (t2 < tMax) {
        tMax = t2;
        normalMax = { ...n2 };
      }

      if (tMin > tMax) return null;
    }
  }

  if (tMin > 0.001) {
    return { distance: tMin, normal: normalMin };
  }
  if (tMax > 0.001) {
    return { distance: tMax, normal: normalMax };
  }

  return null;
}

function getAABB(wall: WallData): { min: Vec3; max: Vec3 } {
  const [px, py, pz] = wall.position;
  const [sx, sy, sz] = wall.size;
  return {
    min: vec3(px - sx / 2, py - sy / 2, pz - sz / 2),
    max: vec3(px + sx / 2, py + sy / 2, pz + sz / 2),
  };
}

function findClosestHit(
  origin: Vec3,
  dir: Vec3,
  walls: WallData[],
  maxDist: number,
  roomSize: { width: number; height: number; depth: number }
): RayHit | null {
  let closest: RayHit | null = null;

  const roomHalf = vec3(roomSize.width / 2, roomSize.height / 2, roomSize.depth / 2);
  const roomMin = scale(roomHalf, -1);
  const roomMax = roomHalf;

  const roomHit = rayAABBIntersect(origin, dir, roomMin, roomMax);
  if (roomHit && roomHit.distance < maxDist) {
    closest = {
      point: add(origin, scale(dir, roomHit.distance)),
      normal: roomHit.normal,
      distance: roomHit.distance,
      absorptionCoeff: 0.05,
    };
  }

  for (const wall of walls) {
    const aabb = getAABB(wall);
    const hit = rayAABBIntersect(origin, dir, aabb.min, aabb.max);

    if (hit && hit.distance < maxDist) {
      if (!closest || hit.distance < closest.distance) {
        closest = {
          point: add(origin, scale(dir, hit.distance)),
          normal: hit.normal,
          distance: hit.distance,
          absorptionCoeff: wall.absorptionCoeff,
        };
      }
    }
  }

  return closest;
}

function fibonacciSphere(numRays: number): Vec3[] {
  const directions: Vec3[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < numRays; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / numRays);
    directions.push(
      vec3(
        Math.sin(phi) * Math.cos(theta),
        Math.sin(phi) * Math.sin(theta),
        Math.cos(phi)
      )
    );
  }

  return directions;
}

export interface TraceResult {
  rays: RayResult[];
  totalEnergyAtListener: number;
  directEnergy: number;
  directPathBlocked: boolean;
}

export function traceRays(
  sourcePos: [number, number, number],
  listenerPos: [number, number, number],
  walls: WallData[],
  roomSize: { width: number; height: number; depth: number },
  numRays: number = 128,
  maxReflections: number = 6,
  listenerRadius: number = 0.8,
  sourcePower: number = 1.0
): TraceResult {
  const origin = vec3(sourcePos[0], sourcePos[1], sourcePos[2]);
  const listener = vec3(listenerPos[0], listenerPos[1], listenerPos[2]);
  const directions = fibonacciSphere(numRays);
  const energyPerRay = sourcePower / numRays;

  const rays: RayResult[] = [];
  let totalEnergyAtListener = 0;
  let directEnergy = 0;
  let directPathBlocked = false;

  const toListener = sub(listener, origin);
  const directDist = length(toListener);

  if (directDist > 0.01) {
    const directDir = normalize(toListener);
    const directHit = findClosestHit(origin, directDir, walls, directDist, roomSize);

    if (!directHit || directHit.distance >= directDist - 0.01) {
      const directIntensity = sourcePower / (4 * Math.PI * directDist * directDist);
      directEnergy = directIntensity;
      totalEnergyAtListener += directIntensity;
      rays.push({
        from: [...sourcePos] as [number, number, number],
        to: [...listenerPos] as [number, number, number],
        reflections: 0,
        intensity: directIntensity,
      });
    } else {
      directPathBlocked = true;
    }
  }

  for (const dir of directions) {
    let currentOrigin = { ...origin };
    let currentDir = { ...dir };
    let energy = energyPerRay;
    let prevPoint: Vec3 = { ...origin };

    for (let bounce = 0; bounce < maxReflections; bounce++) {
      const hit = findClosestHit(currentOrigin, currentDir, walls, 50, roomSize);
      if (!hit) break;

      const toListenerVec = sub(listener, hit.point);
      const distToListener = length(toListenerVec);

      if (distToListener < listenerRadius) {
        const receivedEnergy = (energy * (1 - hit.absorptionCoeff)) / (4 * Math.PI * distToListener * distToListener + 0.01);
        totalEnergyAtListener += receivedEnergy;

        rays.push({
          from: [prevPoint.x, prevPoint.y, prevPoint.z] as [number, number, number],
          to: [hit.point.x, hit.point.y, hit.point.z] as [number, number, number],
          reflections: bounce + 1,
          intensity: receivedEnergy,
        });
      }

      energy *= 1 - hit.absorptionCoeff;
      if (energy < 1e-8) break;

      currentDir = reflect(currentDir, hit.normal);
      currentOrigin = add(hit.point, scale(currentDir, 0.001));
      prevPoint = { ...hit.point };
    }
  }

  return {
    rays,
    totalEnergyAtListener,
    directEnergy,
    directPathBlocked,
  };
}
