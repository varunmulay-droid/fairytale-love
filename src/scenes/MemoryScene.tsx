import React from 'react'
import { Canvas } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'

const MemoryScene: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#171B26', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <Canvas><Sparkles count={150} scale={15} size={3} speed={0.3} opacity={0.4} color="#A96F78" /></Canvas>
      </div>
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <h2 className="chapter-title" style={{ fontSize: '2.5rem' }}>Chapter Two: My Favourite Memories</h2>
        <p className="emotional-text">Moments I Treasure Forever</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginTop: '3rem' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ width: '200px', height: '250px', background: 'rgba(232, 217, 195, 0.1)', border: '2px solid rgba(197, 163, 107, 0.3)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '3rem', opacity: 0.5 }}>📷</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
export default MemoryScene
