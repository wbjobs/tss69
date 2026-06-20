import { useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';

export default function Listener() {
  const meshRef = useRef<THREE.Mesh>(null);
  const setListenerPosition = useSceneStore((s) => s.setListenerPosition);
  const listenerPosition = useSceneStore((s) => s.listenerPosition);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { gl } = useThree();

  useFrame(() => {
    if (meshRef.current && !dragging) {
      meshRef.current.position.lerp(new THREE.Vector3(...listenerPosition), 0.1);
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setDragging(true);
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
      setListenerPosition([e.point.x, e.point.y, e.point.z]);
    }
  };

  return (
    <mesh
      ref={meshRef}
      position={listenerPosition}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onPointerMissed={handlePointerUp}
    >
      <sphereGeometry args={[0.2, 32, 32]} />
      <meshStandardMaterial
        color={hovered ? '#67e8f9' : '#06b6d4'}
        emissive={hovered ? '#22d3ee' : '#06b6d4'}
        emissiveIntensity={hovered ? 1.0 : 0.5}
        roughness={0.2}
        metalness={0.8}
      />
    </mesh>
  );
}
