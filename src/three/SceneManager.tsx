import { useFairytale } from '../state/store'
import ForestScene from '../scenes/ForestScene'
import BookScene from '../scenes/BookScene'
import GardenScene from '../scenes/GardenScene'
import CastleScene from '../scenes/CastleScene'
import FinaleScene from '../scenes/FinaleScene'

const SCENES = [ForestScene, BookScene, GardenScene, CastleScene, FinaleScene]

/** Mounts exactly one chapter environment at a time. */
export default function SceneManager() {
  const chapter = useFairytale((s) => s.chapter)
  const Scene = SCENES[chapter] ?? ForestScene
  return <Scene key={chapter} />
}
