import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useFairytale } from '../state/store'

/**
 * The cinematic finish: bloom for every glowing thing, a filmic vignette
 * and ACES tone mapping. Kept deliberately restrained — glow should feel
 * like light, not like a filter.
 */
export default function Effects() {
  const quality = useFairytale((s) => s.quality)
  const high = quality === 'high'

  return (
    <EffectComposer multisampling={high ? 2 : 0}>
      <Bloom
        intensity={high ? 1.05 : 0.65}
        luminanceThreshold={high ? 0.22 : 0.3}
        luminanceSmoothing={0.5}
        mipmapBlur
        radius={high ? 0.72 : 0.55}
      />
      <Vignette offset={0.22} darkness={0.8} eskil={false} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
