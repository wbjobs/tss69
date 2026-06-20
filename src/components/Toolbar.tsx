import { useSceneStore } from '../store/useSceneStore';
import { Plus, RotateCcw, Box, BoxSelect } from 'lucide-react';

export default function Toolbar() {
  const addWall = useSceneStore((s) => s.addWall);
  const resetScene = useSceneStore((s) => s.resetScene);
  const walls = useSceneStore((s) => s.walls);

  const wallCount = walls.filter((w) => w.type === 'wall').length;
  const obstacleCount = walls.filter((w) => w.type === 'obstacle').length;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 bg-[#0c1220]/80 backdrop-blur-md border border-[#1e293b] rounded-full px-4 py-2 shadow-2xl">
      <button
        onClick={() => addWall('wall')}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] hover:text-[#e2e8f0] transition-all text-sm"
      >
        <Box size={14} />
        <span>添加墙壁</span>
        <span className="text-[10px] text-[#475569] ml-1">({wallCount})</span>
      </button>

      <div className="w-px h-5 bg-[#1e293b]" />

      <button
        onClick={() => addWall('obstacle')}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] hover:text-[#e2e8f0] transition-all text-sm"
      >
        <BoxSelect size={14} />
        <span>添加障碍物</span>
        <span className="text-[10px] text-[#475569] ml-1">({obstacleCount})</span>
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
