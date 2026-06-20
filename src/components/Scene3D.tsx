import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { useSceneStore } from '../store/useSceneStore';
import DraggableCube from './DraggableCube';
import SoundSource from './SoundSource';
import Listener from './Listener';
import SoundRay from './SoundRay';
import Heatmap from './Heatmap';

function SceneContent() {
  const walls = useSceneStore((s) => s.walls);
  const sources = useSceneStore((s) => s.sources);
  const roomSize = useSceneStore((s) => s.roomSize);
  const selectedSourceId = useSceneStore((s) => s.selectedSourceId);
  const heatmapMode = useSceneStore((s) => s.heatmapMode);

  return (
    <>
      <fog attach="fog" args={['#0a0e17', 15, 40]} />
      <ambientLight intensity={0.15} color="#c4b5a0" />

      {sources.map((src) => (
        <SoundSource
          key={src.id}
          source={src}
          selected={selectedSourceId === src.id}
        />
      ))}
      <Listener />
      <SoundRay />
      {heatmapMode && <Heatmap />}

      {walls.map((wall) => (
        <DraggableCube key={wall.id} wall={wall} />
      ))}

      <Grid
        position={[0, -roomSize.height / 2, 0]}
        args={[20, 20]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#1e293b"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#334155"
        fadeDistance={30}
        fadeStrength={1}
        infiniteGrid
      />

      <mesh
        position={[0, roomSize.height / 2, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[roomSize.width, roomSize.depth]} />
        <meshStandardMaterial
          color="#0f172a"
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh position={[-roomSize.width / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[roomSize.depth, roomSize.height]} />
        <meshStandardMaterial color="#0f172a" transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[roomSize.width / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[roomSize.depth, roomSize.height]} />
        <meshStandardMaterial color="#0f172a" transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -roomSize.depth / 2]}>
        <planeGeometry args={[roomSize.width, roomSize.height]} />
        <meshStandardMaterial color="#0f172a" transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, roomSize.depth / 2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[roomSize.width, roomSize.height]} />
        <meshStandardMaterial color="#0f172a" transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>

      <mesh
        position={[0, -roomSize.height / 2 + 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[roomSize.width, roomSize.depth]} />
        <meshStandardMaterial color="#1a1f2e" roughness={0.9} />
      </mesh>

      <OrbitControls
        makeDefault
        maxPolarAngle={Math.PI * 0.85}
        minDistance={3}
        maxDistance={25}
      />
    </>
  );
}

export default function Scene3D() {
  return (
    <Canvas
      shadows
      camera={{ position: [8, 8, 12], fov: 50 }}
      style={{ background: '#0a0e17' }}
    >
      <SceneContent />
    </Canvas>
  );
}
