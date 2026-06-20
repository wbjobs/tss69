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
    const c = splToColor(acousticsResult.spl);
    return `#${c.getHexString()}`;
  }, [acousticsResult]);

  const points = useMemo(() => [
    new THREE.Vector3(...sourcePosition),
    new THREE.Vector3(...listenerPosition),
  ], [sourcePosition, listenerPosition]);

  const threeColor = useMemo(() => {
    if (!acousticsResult) return new THREE.Color('#22c55e');
    return splToColor(acousticsResult.spl);
  }, [acousticsResult]);

  const particleCount = 6;

  useFrame((_, delta) => {
    timeRef.current += delta;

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
    });
  });

  return (
    <group>
      <Line
        points={points}
        color={color}
        lineWidth={3}
      />
      {Array.from({ length: particleCount }).map((_, i) => (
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
    </group>
  );
}
