import Scene3D from '@/components/Scene3D';
import Dashboard from '@/components/Dashboard';
import Toolbar from '@/components/Toolbar';
import { useAcoustics } from '@/hooks/useAcoustics';
import { useSceneStore } from '@/store/useSceneStore';

export default function Home() {
  useAcoustics();
  const sources = useSceneStore((s) => s.sources);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0a0e17]">
      <div className="flex-1 relative">
        <Toolbar />
        <Scene3D />
        <div className="absolute bottom-4 left-4 bg-[#0c1220]/70 backdrop-blur-sm border border-[#1e293b] rounded-lg px-3 py-2 text-[10px] text-[#64748b] space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            {sources.map((s) => (
              <span key={s.id} className="flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: s.color, boxShadow: `0 0 4px ${s.color}` }}
                />
                {s.id}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-1 border-t border-[#1e293b]">
            <span className="text-[#06b6d4]">●</span> 听众 &nbsp;
            <span className="text-[#4a5568]">■</span> 墙壁 &nbsp;
            <span className="text-[#b45309]">■</span> 障碍物
          </div>
        </div>
      </div>
      <div className="w-80 xl:w-96 flex-shrink-0">
        <Dashboard />
      </div>
    </div>
  );
}
