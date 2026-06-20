export interface WallData {
  position: [number, number, number];
  size: [number, number, number];
  absorptionCoeff: number;
}

export interface SourceData {
  id?: string;
  position: [number, number, number];
  power: number;
  frequency: number;
  volume: number;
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
  sourceId?: string;
}

export interface AcousticsRequest {
  walls: WallData[];
  sources: SourceData[];
  listener: ListenerData;
  roomSize: RoomSize;
}

export interface SourceContribution {
  sourceId: string;
  spl: number;
  directPathBlocked: boolean;
}

export interface AcousticsResponse {
  rt60: number;
  spl: number;
  rays: RayResult[];
  directPathBlocked: boolean;
  sourceContributions: SourceContribution[];
}

export interface HeatmapRequest {
  walls: WallData[];
  sources: SourceData[];
  listenerHeight: number;
  roomSize: RoomSize;
  resolution: number;
}

export interface HeatmapResponse {
  gridSize: { cols: number; rows: number };
  bounds: {
    xMin: number;
    xMax: number;
    zMin: number;
    zMax: number;
  };
  cells: number[];
  minSpl: number;
  maxSpl: number;
}

export interface ExportData {
  timestamp: string;
  scene: {
    walls: WallData[];
    sources: SourceData[];
    listener: ListenerData;
    roomSize: RoomSize;
  };
  result: AcousticsResponse;
}
