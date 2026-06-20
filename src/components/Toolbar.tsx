import { useSceneStore } from '../store/useSceneStore';
import {
  Plus, RotateCcw, Box, BoxSelect, Volume2,
  Map, Download, X,
} from 'lucide-react';

export default function Toolbar() {
  const addWall = useSceneStore((s) => s.addWall);
  const addSource = useSceneStore((s) => s.addSource);
  const resetScene = useSceneStore((s) => s.resetScene);
  const walls = useSceneStore((s) => s.walls);
  const sources = useSceneStore((s) => s.sources);
  const heatmapMode = useSceneStore((s) => s.heatmapMode);
  const setHeatmapMode = useSceneStore((s) => s.setHeatmapMode);
  const acousticsResult = useSceneStore((s) => s.acousticsResult);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);
  const roomSize = useSceneStore((s) => s.roomSize);

  const wallCount = walls.filter((w) => w.type === 'wall').length;
  const obstacleCount = walls.filter((w) => w.type === 'obstacle').length;

  const handleExport = () => {
    const data = {
      timestamp: new Date().toISOString(),
      scene: {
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
      },
      result: acousticsResult,
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `acoustics-scene-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 bg-[#0c1220]/80 backdrop-blur-md border border-[#1e293b] rounded-full px-4 py-2 shadow-2xl">
      <button
        onClick={() => addWall('wall')}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] hover:text-[#e2e8f0] transition-all text-sm"
      >
        <Box size={14} />
        <span>墙壁</span>
        <span className="text-[10px] text-[#475569] ml-1">({wallCount})</span>
      </button>

      <button
        onClick={() => addWall('obstacle')}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] hover:text-[#e2e8f0] transition-all text-sm"
      >
        <BoxSelect size={14} />
        <span>障碍物</span>
        <span className="text-[10px] text-[#475569] ml-1">({obstacleCount})</span>
      </button>

      <div className="w-px h-5 bg-[#1e293b]" />

      <button
        onClick={addSource}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] hover:text-[#e2e8f0] transition-all text-sm"
      >
        <Volume2 size={14} />
        <span>声源</span>
        <span className="text-[10px] text-[#475569] ml-1">({sources.length})</span>
      </button>

      <div className="w-px h-5 bg-[#1e293b]" />

      <button
        onClick={() => setHeatmapMode(!heatmapMode)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all text-sm ${
          heatmapMode
            ? 'bg-[#f59e0b] text-[#0c1220]'
            : 'bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] hover:text-[#e2e8f0]'
        }`}
      >
        <Map size={14} />
        <span>{heatmapMode ? '关闭热力图' : '热力图'}</span>
      </button>

      <button
        onClick={handleExport}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] hover:text-[#e2e8f0] transition-all text-sm"
      >
        <Download size={14} />
        <span>导出</span>
      </button>

      <div className="w-px h-5 bg-[#1e293b]" />

      <button
        onClick={resetScene}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b] hover:bg-[#7f1d1d] text-[#94a3b8] hover:text-[#fca5a5] transition-all text-sm"
      >
        <RotateCcw size={14} />
        <span>重置</span>
      </button>
    </div>
  );
}
