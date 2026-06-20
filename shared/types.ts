export interface WallData {
  position: [number, number, number];
  size: [number, number, number];
  absorptionCoeff: number;
}

export interface SourceData {
  position: [number, number, number];
  power: number;
}

export interface ListenerData {
  position: [number, number, number];
}

export interface RoomSize {
  width: number;
  height: number;
  depth: number;
}

export interface RayResult {
  from: [number, number, number];
  to: [number, number, number];
  reflections: number;
  intensity: number;
}

export interface AcousticsRequest {
  walls: WallData[];
  source: SourceData;
  listener: ListenerData;
  roomSize: RoomSize;
}

export interface AcousticsResponse {
  rt60: number;
  spl: number;
  rays: RayResult[];
  directPathBlocked: boolean;
}
