import { useFairytale } from '../state/store'

/** "Once upon a time…" — the opening veil that lifts once the first frame is rendered. */
export default function LoadingScreen() {
  const started = useFairytale((s) => s.started)

  return (
    <div className={`loading-screen${started ? ' is-done' : ''}`} aria-hidden={started}>
      <p className="loading-script">Once upon a time…</p>
      <div className="loading-line" aria-hidden="true">
        <span />
      </div>
      <p className="loading-caption">a story written in the stars</p>
    </div>
  )
}
