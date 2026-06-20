import { useSceneStore } from '../store/useSceneStore';
import GaugeChart from './GaugeChart';

export default function Dashboard() {
  const acousticsResult = useSceneStore((s) => s.acousticsResult);
  const isCalculating = useSceneStore((s) => s.isCalculating);
  const sourcePosition = useSceneStore((s) => s.sourcePosition);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);

  const rt60 = acousticsResult?.rt60 ?? 0;
  const spl = acousticsResult?.spl ?? 0;

  const distance = Math.sqrt(
    (sourcePosition[0] - listenerPosition[0]) ** 2 +
    (sourcePosition[1] - listenerPosition[1]) ** 2 +
    (sourcePosition[2] - listenerPosition[2]) ** 2
  );

  return (
    <div className="flex flex-col h-full bg-[#0c1220] border-l border-[#1e293b] overflow-y-auto">
      <div className="p-5 border-b border-[#1e293b]">
        <h2 className="text-lg font-semibold text-[#e2e8f0] tracking-wide">
          声学仪表盘
        </h2>
        <p className="text-xs text-[#64748b] mt-1">Acoustics Dashboard</p>
      </div>

      <div className="p-4 space-y-4 flex-1">
        <div className="rounded-xl bg-[#111827] border border-[#1e293b] p-4 h-52">
          <GaugeChart
            value={rt60}
            min={0}
            max={5}
            label="混响时间 RT60"
            unit="秒 (s)"
            colorStops={[
              { offset: 0, color: '#22c55e' },
              { offset: 0.4, color: '#eab308' },
              { offset: 0.7, color: '#f97316' },
              { offset: 1, color: '#ef4444' },
            ]}
          />
        </div>

        <div className="rounded-xl bg-[#111827] border border-[#1e293b] p-4 h-52">
          <GaugeChart
            value={spl}
            min={30}
            max={90}
            label="声压级 SPL"
            unit="分贝 (dB)"
            colorStops={[
              { offset: 0, color: '#22c55e' },
              { offset: 0.4, color: '#eab308' },
              { offset: 0.7, color: '#f97316' },
              { offset: 1, color: '#ef4444' },
            ]}
          />
        </div>

        <div className="rounded-xl bg-[#111827] border border-[#1e293b] p-4 space-y-3">
          <h3 className="text-sm font-medium text-[#94a3b8]">场景参数</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0c1220] rounded-lg p-3">
              <div className="text-[10px] text-[#64748b] uppercase tracking-wider">距离</div>
              <div className="text-lg font-mono text-[#e2e8f0] mt-1">{distance.toFixed(2)}</div>
              <div className="text-[10px] text-[#475569]">米</div>
            </div>
            <div className="bg-[#0c1220] rounded-lg p-3">
              <div className="text-[10px] text-[#64748b] uppercase tracking-wider">RT60</div>
              <div className="text-lg font-mono text-[#e2e8f0] mt-1">{rt60.toFixed(2)}</div>
              <div className="text-[10px] text-[#475569]">秒</div>
            </div>
            <div className="bg-[#0c1220] rounded-lg p-3">
              <div className="text-[10px] text-[#64748b] uppercase tracking-wider">SPL</div>
              <div className="text-lg font-mono text-[#e2e8f0] mt-1">{spl.toFixed(1)}</div>
              <div className="text-[10px] text-[#475569]">dB</div>
            </div>
            <div className="bg-[#0c1220] rounded-lg p-3">
              <div className="text-[10px] text-[#64748b] uppercase tracking-wider">状态</div>
              <div className="flex items-center gap-2 mt-1">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isCalculating ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                  }`}
                />
                <span className="text-sm text-[#e2e8f0]">
                  {isCalculating ? '计算中' : '就绪'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#111827] border border-[#1e293b] p-4">
          <h3 className="text-sm font-medium text-[#94a3b8] mb-3">声线颜色图例</h3>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-3 rounded-full" style={{
              background: 'linear-gradient(to right, #22c55e, #eab308, #ef4444)',
            }} />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-[#64748b]">低 SPL</span>
            <span className="text-[10px] text-[#64748b]">中 SPL</span>
            <span className="text-[10px] text-[#64748b]">高 SPL</span>
          </div>
        </div>
      </div>
    </div>
  );
}
