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
    <EffectComposer multisampling={high ? 4 : 0}>
      <Bloom
        intensity={high ? 1.1 : 0.7}
        luminanceThreshold={0.22}
        luminanceSmoothing={0.5}
        mipmapBlur
        radius={0.72}
      />
      <Vignette offset={0.22} darkness={0.8} eskil={false} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
