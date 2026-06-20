import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';

function splToColor(spl: number): THREE.Color {
  if (spl <= 45) return new THREE.Color('#22c55e');
  if (spl <= 65) {
    const t = (spl - 45) / 20;
    return new THREE.Color('#22c55e').lerp(new THREE.Color('#eab308'), t);
  }
  if (spl <= 80) {
    const t = (spl - 65) / 15;
    return new THREE.Color('#eab308').lerp(new THREE.Color('#ef4444'), t);
  }
  return new THREE.Color('#ef4444');
}

export default function SoundRay() {
  const sourcePosition = useSceneStore((s) => s.sourcePosition);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);
  const acousticsResult = useSceneStore((s) => s.acousticsResult);

  const particleRefs = useRef<THREE.Mesh[]>([]);
  const timeRef = useRef(0);

  const color = useMemo(() => {
    if (!acousticsResult) return '#22c55e';
    if (acousticsResult.directPathBlocked) return '#475569';
    const c = splToColor(acousticsResult.spl);
    return `#${c.getHexString()}`;
  }, [acousticsResult]);

  const threeColor = useMemo(() => {
    if (!acousticsResult) return new THREE.Color('#22c55e');
    if (acousticsResult.directPathBlocked) return new THREE.Color('#475569');
    return splToColor(acousticsResult.spl);
  }, [acousticsResult]);

  const blocked = acousticsResult?.directPathBlocked ?? false;

  const points = useMemo(() => [
    new THREE.Vector3(...sourcePosition),
    new THREE.Vector3(...listenerPosition),
  ], [sourcePosition, listenerPosition]);

  const particleCount = 6;

  useFrame((_, delta) => {
    timeRef.current += delta;

    if (!blocked) {
      particleRefs.current.forEach((mesh, i) => {
        if (!mesh) return;
        const t = ((timeRef.current * 0.8 + i / particleCount) % 1);
        mesh.position.set(
          sourcePosition[0] + (listenerPosition[0] - sourcePosition[0]) * t,
          sourcePosition[1] + (listenerPosition[1] - sourcePosition[1]) * t,
          sourcePosition[2] + (listenerPosition[2] - sourcePosition[2]) * t
        );
        (mesh.material as THREE.MeshBasicMaterial).color.copy(threeColor);
        (mesh.material as THREE.MeshBasicMaterial).opacity = 0.6 + Math.sin(t * Math.PI) * 0.4;
        mesh.visible = true;
      });
    } else {
      particleRefs.current.forEach((mesh) => {
        if (mesh) mesh.visible = false;
      });
    }
  });

  return (
    <group>
      <Line
        points={points}
        color={color}
        lineWidth={blocked ? 2 : 3}
        dashed={blocked}
        dashSize={0.2}
        gapSize={0.15}
        dashScale={1}
        transparent
        opacity={blocked ? 0.5 : 1}
      />
      {!blocked && Array.from({ length: particleCount }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) particleRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.8} />
        </mesh>
      ))}

      {blocked && (
        <mesh position={listenerPosition}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshBasicMaterial color="#64748b" transparent opacity={0.4} />
        </mesh>
      )}
    </group>
  );
}
