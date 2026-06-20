import { useEffect, useRef, useCallback } from 'react';
import { useSceneStore } from '../store/useSceneStore';
import { calculateAcoustics, calculateHeatmap } from '../utils/api';

export function useAcoustics() {
  const walls = useSceneStore((s) => s.walls);
  const sources = useSceneStore((s) => s.sources);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);
  const roomSize = useSceneStore((s) => s.roomSize);
  const setAcousticsResult = useSceneStore((s) => s.setAcousticsResult);
  const setIsCalculating = useSceneStore((s) => s.setIsCalculating);
  const heatmapMode = useSceneStore((s) => s.heatmapMode);
  const setHeatmapData = useSceneStore((s) => s.setHeatmapData);
  const setHeatmapLoading = useSceneStore((s) => s.setHeatmapLoading);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef(false);
  const lastDataRef = useRef<string | null>(null);
  const heatmapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doCalculate = useCallback(async () => {
    const data = {
      walls: walls.map((w) => ({
        position: w.position,
        size: w.size,
        absorptionCoeff: w.absorptionCoeff,
      })),
      sources: sources.map((s) => ({
        id: s.id,
        position: s.position,
        power: s.power,
        frequency: s.frequency,
        volume: s.volume,
      })),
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
  }, [walls, sources, listenerPosition, roomSize, setAcousticsResult, setIsCalculating]);

  const doHeatmap = useCallback(async () => {
    if (!heatmapMode) return;

    const data = {
      walls: walls.map((w) => ({
        position: w.position,
        size: w.size,
        absorptionCoeff: w.absorptionCoeff,
      })),
      sources: sources.map((s) => ({
        id: s.id,
        position: s.position,
        power: s.power,
        frequency: s.frequency,
        volume: s.volume,
      })),
      listenerHeight: listenerPosition[1],
      roomSize,
      resolution: 16,
    };

    setHeatmapLoading(true);
    try {
      const result = await calculateHeatmap(data);
      if (result) {
        setHeatmapData(result);
      }
    } finally {
      setHeatmapLoading(false);
    }
  }, [
    walls, sources, listenerPosition, roomSize, heatmapMode,
    setHeatmapData, setHeatmapLoading,
  ]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(doCalculate, 200);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [doCalculate]);

  useEffect(() => {
    if (!heatmapMode) return;
    if (heatmapTimerRef.current) clearTimeout(heatmapTimerRef.current);
    heatmapTimerRef.current = setTimeout(doHeatmap, 400);
    return () => {
      if (heatmapTimerRef.current) clearTimeout(heatmapTimerRef.current);
    };
  }, [doHeatmap, heatmapMode]);
}
