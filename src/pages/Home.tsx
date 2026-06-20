import Scene3D from '@/components/Scene3D';
import Dashboard from '@/components/Dashboard';
import Toolbar from '@/components/Toolbar';
import { useAcoustics } from '@/hooks/useAcoustics';

export default function Home() {
  useAcoustics();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0a0e17]">
      <div className="flex-1 relative">
        <Toolbar />
        <Scene3D />
        <div className="absolute bottom-4 left-4 bg-[#0c1220]/70 backdrop-blur-sm border border-[#1e293b] rounded-lg px-3 py-2 text-[10px] text-[#64748b]">
          <span className="text-[#f59e0b]">●</span> 声源 &nbsp;
          <span className="text-[#06b6d4]">●</span> 听众 &nbsp;
          <span className="text-[#4a5568]">■</span> 墙壁 &nbsp;
          <span className="text-[#b45309]">■</span> 障碍物
        </div>
      </div>
      <div className="w-80 xl:w-96 flex-shrink-0">
        <Dashboard />
      </div>
    </div>
  );
}
