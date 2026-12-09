import React from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, Sparkles } from '@react-three/drei'
import { useStoryStore } from '../store/storyStore'

const Tree: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 1, 0]}>
      <cylinderGeometry args={[0.1, 0.1, 2, 8]} />
      <meshStandardMaterial color="#1a1510" />
    </mesh>
    <mesh position={[0, 2.5, 0]}>
      <coneGeometry args={[0.8, 3, 8]} />
      <meshStandardMaterial color="#1e3329" />
    </mesh>
    <mesh position={[0, 3.5, 0]}>
      <coneGeometry args={[0.6, 2, 8]} />
      <meshStandardMaterial color="#263D35" />
    </mesh>
  </group>
)

const ForestScene: React.FC = () => {
  const { setCurrentChapter } = useStoryStore()

  return (
    <div className="scene-fullscreen">
      <Canvas camera={{ position: [0, 1, 8], fov: 60 }}>
        <fog attach="fog" args={['#171B26', 2, 18]} />
        <color attach="background" args={['#171B26']} />
        <ambientLight intensity={0.2} />
        <pointLight position={[5, 5, 5]} intensity={1} color="#C5A36B" />
        
        {/* 3D Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial color="#11151c" />
        </mesh>

        {/* 3D Trees */}
        <Tree position={[-4, -1, -5]} />
        <Tree position={[5, -1, -8]} />
        <Tree position={[-6, -1, -10]} />
        <Tree position={[7, -1, -4]} />

        <Stars radius={50} depth={30} count={2000} factor={3} saturation={0} fade speed={1} />
        <Sparkles count={150} scale={15} size={3} speed={0.4} opacity={0.6} color="#C5A36B" />
      </Canvas>
      
      <div className="overlay-content">
        <h1 className="chapter-title main-title">A Story Written in the Stars</h1>
        <p className="emotional-text">A little world, created just for you.</p>
        <button className="btn-primary" onClick={() => setCurrentChapter('storybook')}>
          Enter Our Fairytale
        </button>
      </div>
    </div>
  )
}

export default ForestScene
