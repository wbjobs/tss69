import { useMemo } from 'react';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';

function splToColor(spl: number, minSpl: number, maxSpl: number): THREE.Color {
  const range = Math.max(1, maxSpl - minSpl);
  const t = Math.max(0, Math.min(1, (spl - minSpl) / range));

  if (t <= 0.33) {
    const u = t / 0.33;
    return new THREE.Color('#1e40af').lerp(new THREE.Color('#06b6d4'), u);
  } else if (t <= 0.66) {
    const u = (t - 0.33) / 0.33;
    return new THREE.Color('#06b6d4').lerp(new THREE.Color('#eab308'), u);
  } else {
    const u = (t - 0.66) / 0.34;
    return new THREE.Color('#eab308').lerp(new THREE.Color('#ef4444'), u);
  }
}

export default function Heatmap() {
  const heatmapData = useSceneStore((s) => s.heatmapData);
  const heatmapLoading = useSceneStore((s) => s.heatmapLoading);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);

  const cellMeshes = useMemo(() => {
    if (!heatmapData) return null;

    const { gridSize, bounds, cells, minSpl, maxSpl } = heatmapData;
    const { cols, rows } = gridSize;
    const { xMin, xMax, zMin, zMax } = bounds;

    const cellWidth = (xMax - xMin) / Math.max(1, cols);
    const cellDepth = (zMax - zMin) / Math.max(1, rows);

    const meshes: { pos: [number, number, number]; color: string; size: [number, number] }[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const spl = cells[idx];
        const x = xMin + c * cellWidth + cellWidth / 2;
        const z = zMin + r * cellDepth + cellDepth / 2;
        const color = splToColor(spl, minSpl, maxSpl);
        meshes.push({
          pos: [x, listenerPosition[1] - 0.98, z],
          color: `#${color.getHexString()}`,
          size: [cellWidth * 0.95, cellDepth * 0.95],
        });
      }
    }

    return meshes;
  }, [heatmapData, listenerPosition]);

  if (heatmapLoading && !heatmapData) {
    return (
      <mesh position={[0, listenerPosition[1] - 0.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial color="#1e293b" transparent opacity={0.5} wireframe />
      </mesh>
    );
  }

  if (!cellMeshes || cellMeshes.length === 0) return null;

  return (
    <group>
      {cellMeshes.map((m, i) => (
        <mesh
          key={i}
          position={m.pos}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={m.size} />
          <meshBasicMaterial color={m.color} transparent opacity={0.75} />
        </mesh>
      ))}

      {heatmapData && (
        <group position={[heatmapData.bounds.xMax + 0.6, listenerPosition[1] - 0.5, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <planeGeometry args={[1.5, 0.12]} />
            <meshBasicMaterial>
              <canvasTexture
                attach="map"
                image={(() => {
                  const canvas = document.createElement('canvas');
                  canvas.width = 256;
                  canvas.height = 16;
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    const grd = ctx.createLinearGradient(0, 0, 256, 0);
                    grd.addColorStop(0, '#1e40af');
                    grd.addColorStop(0.33, '#06b6d4');
                    grd.addColorStop(0.66, '#eab308');
                    grd.addColorStop(1, '#ef4444');
                    ctx.fillStyle = grd;
                    ctx.fillRect(0, 0, 256, 16);
                  }
                  return canvas;
                })()}
              />
            </meshBasicMaterial>
          </mesh>
        </group>
      )}
    </group>
  );
}
