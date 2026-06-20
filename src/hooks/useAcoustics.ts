import { useEffect, useRef, useCallback } from 'react';
import { useSceneStore } from '../store/useSceneStore';
import { calculateAcoustics } from '../utils/api';

export function useAcoustics() {
  const walls = useSceneStore((s) => s.walls);
  const sourcePosition = useSceneStore((s) => s.sourcePosition);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);
  const roomSize = useSceneStore((s) => s.roomSize);
  const setAcousticsResult = useSceneStore((s) => s.setAcousticsResult);
  const setIsCalculating = useSceneStore((s) => s.setIsCalculating);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef(false);
  const lastDataRef = useRef<string | null>(null);

  const doCalculate = useCallback(async () => {
    const data = {
      walls: walls.map((w) => ({
        position: w.position,
        size: w.size,
        absorptionCoeff: w.absorptionCoeff,
      })),
      source: { position: sourcePosition, power: 1.0 },
      listener: { position: listenerPosition },
      roomSize,
    };

    const dataKey = JSON.stringify(data);
    if (dataKey === lastDataRef.current) return;

    if (pendingRef.current) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(doCalculate, 150);
      return;
    }

    pendingRef.current = true;
    setIsCalculating(true);

    try {
      const result = await calculateAcoustics(data);
      if (result) {
        lastDataRef.current = dataKey;
        setAcousticsResult(result);
      }
    } finally {
      pendingRef.current = false;
      setIsCalculating(false);
    }
  }, [walls, sourcePosition, listenerPosition, roomSize, setAcousticsResult, setIsCalculating]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(doCalculate, 200);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [doCalculate]);
}
