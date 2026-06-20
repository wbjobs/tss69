import { useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../store/useSceneStore';

export default function SoundSource() {
  const meshRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const setSourcePosition = useSceneStore((s) => s.setSourcePosition);
  const sourcePosition = useSceneStore((s) => s.sourcePosition);
  const [dragging, setDragging] = useState(false);
  const { gl } = useThree();

  useFrame(() => {
    if (meshRef.current) {
      if (!dragging) {
        meshRef.current.position.lerp(new THREE.Vector3(...sourcePosition), 0.1);
      }
      if (lightRef.current) {
        lightRef.current.position.copy(meshRef.current.position);
      }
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
      setSourcePosition([e.point.x, e.point.y, e.point.z]);
    }
  };

  return (
    <group>
      <mesh
        ref={meshRef}
        position={sourcePosition}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerMissed={handlePointerUp}
      >
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={sourcePosition}
        color="#f59e0b"
        intensity={8}
        distance={15}
        decay={2}
      />
    </group>
  );
}
