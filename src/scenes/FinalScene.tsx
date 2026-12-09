import React from 'react'
import { Canvas } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'

const FinalScene: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
          <ambientLight intensity={0.4} />
          <pointLight position={[0, 5, 5]} intensity={0.8} color="#C5A36B" />
          <Sparkles count={150} scale={10} size={3} speed={0.3} opacity={0.6} color="#C5A36B" />
        </Canvas>
      </div>
      <div style={{ position: 'relative', zIndex: 1, padding: '6rem 2rem', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <h2 className="chapter-title" style={{ fontSize: '3rem', marginBottom: '1.5rem', textShadow: '0 0 40px rgba(197, 163, 107, 0.5)' }}>And our story is still being written...</h2>
        <p className="emotional-text" style={{ fontSize: '2rem', color: '#C5A36B' }}>Our story has no ending — forever together.</p>
        <div style={{ maxWidth: '600px', background: 'rgba(232, 217, 195, 0.08)', border: '1px solid rgba(197, 163, 107, 0.3)', borderRadius: '8px', padding: '3rem', marginTop: '2rem' }}>
          <p className="emotional-text" style={{ fontSize: '1.3rem', lineHeight: '2' }}>My Dearest Shravani,</p>
          <p className="body-text" style={{ marginTop: '1.5rem', lineHeight: '2' }}>This story is just the beginning of our forever.</p>
          <p className="emotional-text" style={{ marginTop: '2rem', fontSize: '1.2rem' }}>Forever Yours</p>
        </div>
      </div>
    </div>
  )
}
export default FinalScene
