import { create } from 'zustand';

export interface WallObject {
  id: string;
  position: [number, number, number];
  size: [number, number, number];
  absorptionCoeff: number;
  type: 'wall' | 'obstacle';
}

export interface AcousticsResult {
  rt60: number;
  spl: number;
  directPathBlocked: boolean;
}

interface SceneState {
  walls: WallObject[];
  sourcePosition: [number, number, number];
  listenerPosition: [number, number, number];
  roomSize: { width: number; height: number; depth: number };
  acousticsResult: AcousticsResult | null;
  isCalculating: boolean;

  addWall: (type: 'wall' | 'obstacle') => void;
  removeWall: (id: string) => void;
  updateWallPosition: (id: string, position: [number, number, number]) => void;
  setSourcePosition: (position: [number, number, number]) => void;
  setListenerPosition: (position: [number, number, number]) => void;
  setAcousticsResult: (result: AcousticsResult | null) => void;
  setIsCalculating: (val: boolean) => void;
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

let wallCounter = 3;
let obstacleCounter = 2;

export const useSceneStore = create<SceneState>((set) => ({
  walls: defaultWalls,
  sourcePosition: [-1, 1.5, 2],
  listenerPosition: [1, 1, 2],
  roomSize: { width: 12, height: 4, depth: 10 },
  acousticsResult: null,
  isCalculating: false,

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

  setSourcePosition: (position) => set({ sourcePosition: position }),
  setListenerPosition: (position) => set({ listenerPosition: position }),
  setAcousticsResult: (result) => set({ acousticsResult: result }),
  setIsCalculating: (val) => set({ isCalculating: val }),

  resetScene: () => {
    wallCounter = 3;
    obstacleCounter = 2;
    set({
      walls: defaultWalls,
      sourcePosition: [-1, 1.5, 2],
      listenerPosition: [1, 1, 2],
      acousticsResult: null,
    });
  },
}));
