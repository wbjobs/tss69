import { useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore, type SourceObject } from '../store/useSceneStore';

interface Props {
  source: SourceObject;
  selected?: boolean;
}

export default function SoundSource({ source, selected }: Props) {
  const meshRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const updateSourcePosition = useSceneStore((s) => s.updateSourcePosition);
  const selectSource = useSceneStore((s) => s.selectSource);
  const [dragging, setDragging] = useState(false);
  const { gl } = useThree();

  useFrame(() => {
    if (meshRef.current) {
      if (!dragging) {
        meshRef.current.position.lerp(new THREE.Vector3(...source.position), 0.1);
      }
      if (lightRef.current) {
        lightRef.current.position.copy(meshRef.current.position);
      }
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setDragging(true);
    selectSource(source.id);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    gl.domElement.style.cursor = 'grabbing';
  };

  const handlePointerUp = () => {
    if (dragging) {
      setDragging(false);
      gl.domElement.style.cursor = 'auto';
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging || !meshRef.current) return;
    e.stopPropagation();
    if (e.point) {
      meshRef.current.position.copy(e.point);
      updateSourcePosition(source.id, [e.point.x, e.point.y, e.point.z]);
    }
  };

  const color = source.color;
  const emissiveIntensity = (source.volume ?? 1) * 1.5;

  return (
    <group>
      {selected && (
        <mesh position={source.position}>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.15} />
        </mesh>
      )}
      <mesh
        ref={meshRef}
        position={source.position}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerMissed={handlePointerUp}
      >
        <sphereGeometry args={[0.22, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={emissiveIntensity}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={source.position}
        color={color}
        intensity={(source.volume ?? 1) * 8}
        distance={15}
        decay={2}
      />
    </group>
  );
}
