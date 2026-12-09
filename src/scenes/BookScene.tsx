import React, { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles, Float } from '@react-three/drei'
import * as THREE from 'three'
import { useStoryStore } from '../store/storyStore'

const Book3D: React.FC = () => {
  const { openBook, setCurrentChapter } = useStoryStore()
  const [isOpen, setIsOpen] = useState(false)
  const coverRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (coverRef.current) {
      const targetRotation = isOpen ? -Math.PI + 0.3 : 0
      coverRef.current.rotation.y = THREE.MathUtils.lerp(coverRef.current.rotation.y, targetRotation, delta * 2)
    }
  })

  const handleClick = () => {
    if (!isOpen) {
      setIsOpen(true)
      openBook()
      setTimeout(() => setCurrentChapter('beginning'), 2000)
    }
  }

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group onClick={handleClick} scale={1.2}>
        <mesh position={[0, 0, -0.15]} castShadow>
          <boxGeometry args={[3, 4, 0.1]} />
          <meshStandardMaterial color="#1a2e25" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.8, 3.8, 0.25]} />
          <meshStandardMaterial color="#E8D9C3" roughness={0.9} />
        </mesh>
        <group position={[-1.5, 0, 0.15]}>
          <group ref={coverRef}>
            <mesh position={[1.5, 0, 0]} castShadow>
              <boxGeometry args={[3, 4, 0.1]} />
              <meshStandardMaterial color="#263D35" roughness={0.7} metalness={0.1} />
            </mesh>
            <mesh position={[1.5, 0, 0.06]}>
              <ringGeometry args={[0.8, 1, 32]} />
              <meshStandardMaterial color="#C5A36B" metalness={0.8} roughness={0.2} />
            </mesh>
          </group>
        </group>
      </group>
    </Float>
  )
}

const BookScene: React.FC = () => {
  return (
    <div className="scene-fullscreen">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <fog attach="fog" args={['#171B26', 5, 20]} />
        <color attach="background" args={['#171B26']} />
        <ambientLight intensity={0.3} />
        <spotLight position={[5, 5, 5]} angle={0.5} penumbra={1} intensity={2} color="#C5A36B" />
        <Book3D />
        <Sparkles count={100} scale={8} size={2} speed={0.4} opacity={0.6} color="#C5A36B" />
      </Canvas>
      <div className="overlay-content bottom">
        <p className="emotional-text">Click the book to open our story...</p>
      </div>
    </div>
  )
}

export default BookScene
