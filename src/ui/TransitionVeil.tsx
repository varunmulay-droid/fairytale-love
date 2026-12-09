import { useFairytale } from '../state/store'

/**
 * The golden veil that covers the screen while scenes swap —
 * a film cut rather than a web page change.
 */
export default function TransitionVeil() {
  const transitioning = useFairytale((s) => s.transitioning)
  return <div className={transitioning ? 'veil is-on' : 'veil'} aria-hidden="true" />
}
