import React from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, Sparkles } from '@react-three/drei'

const CastleScene: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <Canvas camera={{ position: [0, 2, 10], fov: 60 }}>
          <fog attach="fog" args={['#171B26', 5, 25]} />
          <color attach="background" args={['#171B26']} />
          <ambientLight intensity={0.2} />
          <pointLight position={[0, 5, 5]} intensity={1} color="#C5A36B" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
            <planeGeometry args={[50, 50]} />
            <meshStandardMaterial color="#11151c" />
          </mesh>
          <mesh position={[-4, 1, -10]}><cylinderGeometry args={[0.5, 0.7, 4, 8]} /><meshStandardMaterial color="#0f1219" /></mesh>
          <mesh position={[4, 1, -10]}><cylinderGeometry args={[0.5, 0.7, 4, 8]} /><meshStandardMaterial color="#0f1219" /></mesh>
          <mesh position={[0, 2, -12]}><cylinderGeometry args={[0.8, 1, 6, 8]} /><meshStandardMaterial color="#0f1219" /></mesh>
          <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={0.5} />
          <Sparkles count={100} scale={12} size={2} speed={0.4} opacity={0.5} color="#C5A36B" />
        </Canvas>
      </div>
      <div style={{ position: 'relative', zIndex: 1, padding: '6rem 2rem', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h2 className="chapter-title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Chapter Three: A Thousand Tomorrows</h2>
        <p className="emotional-text">Our Dreams Together</p>
        <div style={{ maxWidth: '700px', background: 'rgba(232, 217, 195, 0.05)', border: '1px solid rgba(197, 163, 107, 0.2)', borderRadius: '8px', padding: '3rem', marginTop: '2rem' }}>
          <p className="body-text" style={{ fontSize: '1.2rem', lineHeight: '2' }}>When I think of our future, my heart fills with excitement...</p>
        </div>
      </div>
    </div>
  )
}
export default CastleScene
