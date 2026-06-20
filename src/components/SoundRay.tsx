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
  const sources = useSceneStore((s) => s.sources);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);
  const acousticsResult = useSceneStore((s) => s.acousticsResult);

  const particleRefs = useRef<Map<string, THREE.Mesh[]>>(new Map());
  const timeRef = useRef(0);

  const blocked = acousticsResult?.directPathBlocked ?? false;
  const threeColor = useMemo(() => {
    if (!acousticsResult) return new THREE.Color('#22c55e');
    if (blocked) return new THREE.Color('#475569');
    return splToColor(acousticsResult.spl);
  }, [acousticsResult, blocked]);

  const color = `#${threeColor.getHexString()}`;
  const particleCount = 5;

  useFrame((_, delta) => {
    timeRef.current += delta;

    sources.forEach((src) => {
      const particles = particleRefs.current.get(src.id);
      if (!particles) return;

      if (!blocked) {
        particles.forEach((mesh, i) => {
          if (!mesh) return;
          const t = ((timeRef.current * 0.7 + i / particleCount) % 1);
          mesh.position.set(
            src.position[0] + (listenerPosition[0] - src.position[0]) * t,
            src.position[1] + (listenerPosition[1] - src.position[1]) * t,
            src.position[2] + (listenerPosition[2] - src.position[2]) * t
          );
          const c = new THREE.Color(src.color);
          (mesh.material as THREE.MeshBasicMaterial).color.copy(c);
          (mesh.material as THREE.MeshBasicMaterial).opacity = 0.6 + Math.sin(t * Math.PI) * 0.4;
          mesh.visible = true;
        });
      } else {
        particles.forEach((mesh) => {
          if (mesh) mesh.visible = false;
        });
      }
    });
  });

  return (
    <group>
      {sources.map((src) => {
        const points = [
          new THREE.Vector3(...src.position),
          new THREE.Vector3(...listenerPosition),
        ];
        const contrib = acousticsResult?.sourceContributions?.find(
          (c) => c.sourceId === src.id
        );
        const isBlocked = contrib?.directPathBlocked ?? false;
        const srcColor = src.color;

        return (
          <group key={src.id}>
            <Line
              points={points}
              color={srcColor}
              lineWidth={isBlocked ? 1.5 : 2.5}
              dashed={isBlocked}
              dashSize={0.2}
              gapSize={0.15}
              transparent
              opacity={isBlocked ? 0.35 : 0.85}
            />

            {!isBlocked && Array.from({ length: particleCount }).map((_, i) => (
              <mesh
                key={i}
                ref={(el) => {
                  if (el) {
                    let arr = particleRefs.current.get(src.id);
                    if (!arr) {
                      arr = [];
                      particleRefs.current.set(src.id, arr);
                    }
                    arr[i] = el;
                  }
                }}
              >
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshBasicMaterial color={srcColor} transparent opacity={0.8} />
              </mesh>
            ))}
          </group>
        );
      })}

      {blocked && (
        <mesh position={listenerPosition}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshBasicMaterial color="#64748b" transparent opacity={0.35} />
        </mesh>
      )}
    </group>
  );
}
