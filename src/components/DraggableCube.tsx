import { useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore, type WallObject } from '../store/useSceneStore';

interface DraggableCubeProps {
  wall: WallObject;
}

export default function DraggableCube({ wall }: DraggableCubeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const updateWallPosition = useSceneStore((s) => s.updateWallPosition);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const { gl } = useThree();

  const isWall = wall.type === 'wall';

  useFrame(() => {
    if (meshRef.current && dragging) {
      const pos = meshRef.current.position;
      updateWallPosition(wall.id, [pos.x, pos.y, pos.z]);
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
      updateWallPosition(wall.id, [e.point.x, e.point.y, e.point.z]);
    }
  };

  return (
    <mesh
      ref={meshRef}
      position={wall.position}
      castShadow
      receiveShadow
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        if (!dragging) gl.domElement.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        setHovered(false);
        if (!dragging) gl.domElement.style.cursor = 'auto';
      }}
      onPointerMissed={handlePointerUp}
    >
      <boxGeometry args={wall.size} />
      <meshStandardMaterial
        color={isWall ? '#4a5568' : '#b45309'}
        emissive={hovered || dragging ? (isWall ? '#718096' : '#d97706') : '#000000'}
        emissiveIntensity={hovered || dragging ? 0.3 : 0}
        transparent
        opacity={0.85}
        roughness={0.7}
        metalness={0.1}
      />
    </mesh>
  );
}
