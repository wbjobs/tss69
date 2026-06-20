import { create } from 'zustand';

export interface WallObject {
  id: string;
  position: [number, number, number];
  size: [number, number, number];
  absorptionCoeff: number;
  type: 'wall' | 'obstacle';
}

export interface SourceObject {
  id: string;
  position: [number, number, number];
  power: number;
  frequency: number;
  volume: number;
  color: string;
}

export interface SourceContribution {
  sourceId: string;
  spl: number;
  directPathBlocked: boolean;
}

export interface AcousticsResult {
  rt60: number;
  spl: number;
  directPathBlocked: boolean;
  sourceContributions: SourceContribution[];
}

export interface HeatmapData {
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

interface SceneState {
  walls: WallObject[];
  sources: SourceObject[];
  listenerPosition: [number, number, number];
  roomSize: { width: number; height: number; depth: number };
  acousticsResult: AcousticsResult | null;
  isCalculating: boolean;
  heatmapMode: boolean;
  heatmapData: HeatmapData | null;
  heatmapLoading: boolean;
  selectedSourceId: string | null;

  addWall: (type: 'wall' | 'obstacle') => void;
  removeWall: (id: string) => void;
  updateWallPosition: (id: string, position: [number, number, number]) => void;

  addSource: () => void;
  removeSource: (id: string) => void;
  updateSourcePosition: (id: string, position: [number, number, number]) => void;
  updateSourceParams: (id: string, params: Partial<{ frequency: number; volume: number }>) => void;
  selectSource: (id: string | null) => void;

  setListenerPosition: (position: [number, number, number]) => void;
  setAcousticsResult: (result: AcousticsResult | null) => void;
  setIsCalculating: (val: boolean) => void;

  setHeatmapMode: (val: boolean) => void;
  setHeatmapData: (data: HeatmapData | null) => void;
  setHeatmapLoading: (val: boolean) => void;

  resetScene: () => void;
}

const defaultWalls: WallObject[] = [
  {
    id: 'wall-1',
    position: [-3, 0, 0],
    size: [0.3, 3, 5],
    absorptionCoeff: 0.3,
    type: 'wall',
  },
  {
    id: 'wall-2',
    position: [3, 0, 0],
    size: [0.3, 3, 5],
    absorptionCoeff: 0.3,
    type: 'wall',
  },
  {
    id: 'obstacle-1',
    position: [0, 0, -1],
    size: [2, 1.5, 0.3],
    absorptionCoeff: 0.5,
    type: 'obstacle',
  },
];

const sourceColors = [
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#10b981',
  '#ec4899',
];

const defaultSources: SourceObject[] = [
  {
    id: 'source-1',
    position: [-1, 1.5, 2],
    power: 1.0,
    frequency: 1000,
    volume: 1.0,
    color: sourceColors[0],
  },
];

let wallCounter = 3;
let obstacleCounter = 2;
let sourceCounter = 1;

export const useSceneStore = create<SceneState>((set) => ({
  walls: defaultWalls,
  sources: defaultSources,
  listenerPosition: [1, 1, 2],
  roomSize: { width: 12, height: 4, depth: 10 },
  acousticsResult: null,
  isCalculating: false,
  heatmapMode: false,
  heatmapData: null,
  heatmapLoading: false,
  selectedSourceId: null,

  addWall: (type) => {
    if (type === 'wall') {
      wallCounter++;
      const newWall: WallObject = {
        id: `wall-${wallCounter}`,
        position: [Math.random() * 4 - 2, 0, Math.random() * 4 - 2],
        size: [0.3, 3, 4],
        absorptionCoeff: 0.3,
        type: 'wall',
      };
      set((state) => ({ walls: [...state.walls, newWall] }));
    } else {
      obstacleCounter++;
      const newObstacle: WallObject = {
        id: `obstacle-${obstacleCounter}`,
        position: [Math.random() * 4 - 2, 0, Math.random() * 4 - 2],
        size: [1.5, 1.2, 0.3],
        absorptionCoeff: 0.5,
        type: 'obstacle',
      };
      set((state) => ({ walls: [...state.walls, newObstacle] }));
    }
  },

  removeWall: (id) => {
    set((state) => ({ walls: state.walls.filter((w) => w.id !== id) }));
  },

  updateWallPosition: (id, position) => {
    set((state) => ({
      walls: state.walls.map((w) => (w.id === id ? { ...w, position } : w)),
    }));
  },

  addSource: () => {
    sourceCounter++;
    const colorIdx = sourceCounter % sourceColors.length;
    const newSource: SourceObject = {
      id: `source-${sourceCounter}`,
      position: [
        Math.random() * 6 - 3,
        1 + Math.random(),
        Math.random() * 6 - 3,
      ],
      power: 1.0,
      frequency: 1000,
      volume: 1.0,
      color: sourceColors[colorIdx],
    };
    set((state) => ({ sources: [...state.sources, newSource] }));
  },

  removeSource: (id) => {
    set((state) => {
      const newSources = state.sources.filter((s) => s.id !== id);
      const newSelected = state.selectedSourceId === id
        ? newSources.length > 0 ? newSources[0].id : null
        : state.selectedSourceId;
      return { sources: newSources, selectedSourceId: newSelected };
    });
  },

  updateSourcePosition: (id, position) => {
    set((state) => ({
      sources: state.sources.map((s) => (s.id === id ? { ...s, position } : s)),
    }));
  },

  updateSourceParams: (id, params) => {
    set((state) => ({
      sources: state.sources.map((s) => (s.id === id ? { ...s, ...params } : s)),
    }));
  },

  selectSource: (id) => set({ selectedSourceId: id }),

  setListenerPosition: (position) => set({ listenerPosition: position }),
  setAcousticsResult: (result) => set({ acousticsResult: result }),
  setIsCalculating: (val) => set({ isCalculating: val }),

  setHeatmapMode: (val) => {
    if (!val) {
      set({ heatmapMode: false, heatmapData: null });
    } else {
      set({ heatmapMode: true });
    }
  },

  setHeatmapData: (data) => set({ heatmapData: data }),
  setHeatmapLoading: (val) => set({ heatmapLoading: val }),

  resetScene: () => {
    wallCounter = 3;
    obstacleCounter = 2;
    sourceCounter = 1;
    set({
      walls: defaultWalls,
      sources: defaultSources,
      listenerPosition: [1, 1, 2],
      acousticsResult: null,
      selectedSourceId: null,
      heatmapMode: false,
      heatmapData: null,
    });
  },
}));
