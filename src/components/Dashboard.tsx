import { useSceneStore } from '../store/useSceneStore';
import GaugeChart from './GaugeChart';
import { X } from 'lucide-react';

export default function Dashboard() {
  const acousticsResult = useSceneStore((s) => s.acousticsResult);
  const isCalculating = useSceneStore((s) => s.isCalculating);
  const sources = useSceneStore((s) => s.sources);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);
  const selectedSourceId = useSceneStore((s) => s.selectedSourceId);
  const selectSource = useSceneStore((s) => s.selectSource);
  const addSource = useSceneStore((s) => s.addSource);
  const removeSource = useSceneStore((s) => s.removeSource);
  const updateSourceParams = useSceneStore((s) => s.updateSourceParams);
  const heatmapMode = useSceneStore((s) => s.heatmapMode);
  const heatmapData = useSceneStore((s) => s.heatmapData);
  const heatmapLoading = useSceneStore((s) => s.heatmapLoading);

  const rt60 = acousticsResult?.rt60 ?? 0;
  const spl = acousticsResult?.spl ?? 0;

  const selectedSource = sources.find((s) => s.id === selectedSourceId) ?? sources[0];

  const totalDistance = sources.reduce((sum, s) => {
    const d = Math.sqrt(
      (s.position[0] - listenerPosition[0]) ** 2 +
      (s.position[1] - listenerPosition[1]) ** 2 +
      (s.position[2] - listenerPosition[2]) ** 2
    );
    return sum + d;
  }, 0);
  const avgDistance = sources.length > 0 ? totalDistance / sources.length : 0;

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
            label="声压级 SPL (叠加)"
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
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-[#94a3b8]">声源管理</h3>
            <button
              onClick={addSource}
              className="text-xs px-2 py-1 rounded bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8]"
            >
              + 添加
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {sources.map((s) => {
              const contrib = acousticsResult?.sourceContributions?.find(
                (c) => c.sourceId === s.id
              );
              const isSelected = selectedSource?.id === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => selectSource(s.id)}
                  className={`rounded-lg p-2.5 cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-[#1e293b] border-[#334155]'
                      : 'bg-[#0c1220] border-transparent hover:border-[#1e293b]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ background: s.color, boxShadow: `0 0 6px ${s.color}` }}
                      />
                      <span className="text-xs text-[#e2e8f0]">{s.id}</span>
                      {contrib?.directPathBlocked && (
                        <span className="text-[10px] text-[#64748b]">（遮挡）</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {contrib && (
                        <span className="text-xs text-[#94a3b8] font-mono">
                          {contrib.spl.toFixed(1)} dB
                        </span>
                      )}
                      {sources.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSource(s.id);
                          }}
                          className="text-[#64748b] hover:text-[#ef4444]"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedSource && (
            <div className="pt-2 border-t border-[#1e293b] space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-[#64748b] uppercase tracking-wider">频率</label>
                  <span className="text-[10px] text-[#94a3b8] font-mono">
                    {selectedSource.frequency} Hz
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={20000}
                  step={10}
                  value={selectedSource.frequency}
                  onChange={(e) =>
                    updateSourceParams(selectedSource.id, {
                      frequency: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#f59e0b]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-[#64748b] uppercase tracking-wider">音量</label>
                  <span className="text-[10px] text-[#94a3b8] font-mono">
                    {(selectedSource.volume * 100).toFixed(0)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.01}
                  value={selectedSource.volume}
                  onChange={(e) =>
                    updateSourceParams(selectedSource.id, {
                      volume: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#f59e0b]"
                />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-[#111827] border border-[#1e293b] p-4 space-y-3">
          <h3 className="text-sm font-medium text-[#94a3b8]">场景参数</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0c1220] rounded-lg p-3">
              <div className="text-[10px] text-[#64748b] uppercase tracking-wider">平均距离</div>
              <div className="text-lg font-mono text-[#e2e8f0] mt-1">{avgDistance.toFixed(2)}</div>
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

          {heatmapMode && (
            <div className="pt-3 border-t border-[#1e293b]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#64748b]">热力图</span>
                {heatmapLoading && (
                  <span className="text-[10px] text-[#f59e0b]">计算中...</span>
                )}
              </div>
              {heatmapData && (
                <div className="flex items-center justify-between text-[10px] text-[#94a3b8] font-mono">
                  <span>Min: {heatmapData.minSpl} dB</span>
                  <span>
                    {heatmapData.gridSize.cols}×{heatmapData.gridSize.rows}
                  </span>
                  <span>Max: {heatmapData.maxSpl} dB</span>
                </div>
              )}
            </div>
          )}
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
