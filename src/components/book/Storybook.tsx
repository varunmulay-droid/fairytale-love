import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Float, RoundedBox, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { pageVertexShader, pageFragmentShader } from '../../shaders/book'
import { sharedTime } from '../../three/sharedTime'
import { makeHeartGeometry } from '../finale/GoldenHeart'
import { chapterLocalProgress, easeInOut, remap01 } from '../../state/scroll'

// the antique engraving loads in the background from the first frame
useTexture.preload('images/dore-fairytale.jpg')

const BOOK_W = 3.3
const BOOK_D = 4.6
const PAGE_W = 3.02
const PAGE_D = 4.32

/**
 * The magical tome: leather, gold trim, a heart sigil on the cover, and a
 * turning page that writes itself in golden light. Every motion is driven by
 * the chapter's scroll progress, read live inside useFrame.
 */
export default function Storybook({ sceneIndex = 1 }: { sceneIndex?: number }) {
  const coverHinge = useRef<THREE.Group>(null)
  const pageHinge = useRef<THREE.Group>(null)
  const heartRiser = useRef<THREE.Group>(null)
  const bookLight = useRef<THREE.PointLight>(null)

  // the Doré engraving — a real 1862 fairytale plate, warm as old parchment
  const engraving = useTexture('images/dore-fairytale.jpg')
  useEffect(() => {
    engraving.colorSpace = THREE.SRGBColorSpace
    engraving.anisotropy = 4
  }, [engraving])
  const engravingGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.3, 3.0)
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  useEffect(() => () => engravingGeo.dispose(), [engravingGeo])

  const pageUniforms = useMemo(
    () => ({
      uTime: sharedTime,
      uCurl: { value: 0 },
      uGlow: { value: 0 },
      uHeart: { value: 0 },
    }),
    [],
  )

  const { pageMat, turningPageGeo, restPageGeo, mats, riserMat, riserGeo, sigilGeo } =
    useMemo(() => {
      // hinged at the spine (x = 0), page extends toward +x
      const turningPageGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_D, 24, 1)
      turningPageGeo.rotateX(-Math.PI / 2)
      turningPageGeo.translate(PAGE_W / 2, 0, 0)
      const restPageGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_D)
      restPageGeo.rotateX(-Math.PI / 2)

      return {
        pageMat: new THREE.ShaderMaterial({
          uniforms: pageUniforms,
          vertexShader: pageVertexShader,
          fragmentShader: pageFragmentShader,
          side: THREE.DoubleSide,
        }),
        turningPageGeo,
        restPageGeo,
        mats: {
          leather: new THREE.MeshStandardMaterial({
            color: '#2E4B3C',
            roughness: 0.58,
            metalness: 0.08,
          }),
          gold: new THREE.MeshStandardMaterial({
            color: '#C5A36B',
            roughness: 0.3,
            metalness: 0.85,
            emissive: '#3A2A10',
          }),
          pages: new THREE.MeshStandardMaterial({ color: '#E3D4BC', roughness: 1 }),
        },
        riserMat: new THREE.MeshBasicMaterial({
          color: '#FF7E9D',
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
        riserGeo: makeHeartGeometry(),
        sigilGeo: makeHeartGeometry(),
      }
    },
    [pageUniforms])

  useEffect(
    () => () => {
      pageMat.dispose()
      turningPageGeo.dispose()
      restPageGeo.dispose()
      riserMat.dispose()
      riserGeo.dispose()
      sigilGeo.dispose()
      Object.values(mats).forEach((m) => m.dispose())
    },
    [pageMat, turningPageGeo, restPageGeo, riserMat, riserGeo, sigilGeo, mats],
  )

  useFrame(() => {
    const t = chapterLocalProgress(sceneIndex)

    const openCover = easeInOut(remap01(t, 0.16, 0.58))
    const turn = easeInOut(remap01(t, 0.5, 0.9))

    if (coverHinge.current) coverHinge.current.rotation.z = openCover * Math.PI
    if (pageHinge.current) pageHinge.current.rotation.z = turn * Math.PI

    pageUniforms.uCurl.value = Math.sin(turn * Math.PI)
    pageUniforms.uGlow.value = remap01(t, 0.34, 0.74)
    pageUniforms.uHeart.value = remap01(t, 0.6, 0.94)

    const rise = remap01(t, 0.62, 0.98)
    if (heartRiser.current) {
      heartRiser.current.visible = rise > 0.01
      heartRiser.current.position.y = 0.6 + rise * 3.0
      heartRiser.current.rotation.y = sharedTime.value * 0.5
      heartRiser.current.scale.setScalar(0.12 + rise * 0.34)
    }
    riserMat.opacity = rise * 0.9
    if (bookLight.current) {
      bookLight.current.intensity = 1.5 + openCover * 4 + rise * 2
    }
  })

  return (
    <Float speed={1.6} rotationIntensity={0.16} floatIntensity={0.45}>
      <group position={[0, 1.9, 0]} rotation={[-0.42, 0, 0]}>
        {/* back cover: gold under leather, so the edges read as gilding */}
        <RoundedBox args={[3.44, 0.12, 4.74]} radius={0.05} smoothness={3} position={[1.66, 0.06, 0]} material={mats.gold} />
        <RoundedBox args={[BOOK_W, 0.16, BOOK_D]} radius={0.05} smoothness={3} position={[1.65, 0.14, 0]} material={mats.leather} />

        {/* page stacks */}
        <mesh position={[1.65, 0.4, 0]} material={mats.pages}>
          <boxGeometry args={[PAGE_W, 0.36, PAGE_D]} />
        </mesh>
        <mesh position={[-1.65, 0.35, 0]} material={mats.pages}>
          <boxGeometry args={[PAGE_W, 0.36, PAGE_D]} />
        </mesh>

        {/* resting pages, lit by the story's rose-gold words */}
        <mesh position={[1.65, 0.585, 0]} geometry={restPageGeo} material={pageMat} />

        {/* the left page: an antique engraving of a fairytale forest,
            framed in gold — the book's oldest memory */}
        <mesh position={[-1.65, 0.535, 0]} geometry={restPageGeo} material={mats.pages} />
        <mesh position={[-1.65, 0.542, 0]} geometry={engravingGeo}>
          <meshBasicMaterial map={engraving} color="#E8D4CE" />
        </mesh>
        <mesh position={[-1.65, 0.548, 1.6]} material={mats.gold}>
          <boxGeometry args={[2.52, 0.012, 0.05]} />
        </mesh>
        <mesh position={[-1.65, 0.548, -1.6]} material={mats.gold}>
          <boxGeometry args={[2.52, 0.012, 0.05]} />
        </mesh>
        <mesh position={[-2.92, 0.548, 0]} material={mats.gold}>
          <boxGeometry args={[0.05, 0.012, 3.28]} />
        </mesh>
        <mesh position={[-0.38, 0.548, 0]} material={mats.gold}>
          <boxGeometry args={[0.05, 0.012, 3.28]} />
        </mesh>

        {/* gold spine */}
        <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.gold}>
          <cylinderGeometry args={[0.13, 0.13, BOOK_D + 0.12, 10]} />
        </mesh>

        {/* front cover — hinges open on the spine */}
        <group ref={coverHinge} position={[0, 0.6, 0]}>
          <RoundedBox args={[3.44, 0.12, 4.74]} radius={0.05} smoothness={3} position={[1.66, -0.06, 0]} material={mats.gold} />
          <RoundedBox args={[BOOK_W, 0.16, BOOK_D]} radius={0.05} smoothness={3} position={[1.65, 0.02, 0]} material={mats.leather} />
          {/* heart sigil + ring ornament */}
          <mesh position={[1.65, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold}>
            <torusGeometry args={[0.95, 0.045, 10, 48]} />
          </mesh>
          <mesh position={[1.65, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.22}>
            <primitive object={sigilGeo} attach="geometry" />
            <meshBasicMaterial color="#E8B36B" />
          </mesh>
          {/* clasps */}
          <mesh position={[2.95, 0.12, 1.45]} material={mats.gold}>
            <boxGeometry args={[0.24, 0.12, 0.3]} />
          </mesh>
          <mesh position={[2.95, 0.12, -1.45]} material={mats.gold}>
            <boxGeometry args={[0.24, 0.12, 0.3]} />
          </mesh>
        </group>

        {/* the turning page */}
        <group ref={pageHinge} position={[0, 0.66, 0]}>
          <mesh geometry={turningPageGeo} material={pageMat} />
        </group>

        {/* the heart of the story, rising off the page */}
        <group ref={heartRiser} position={[0, 0.6, 0]} visible={false}>
          <mesh geometry={riserGeo} material={riserMat} />
        </group>

        {/* blush candlelight above the open book */}
        <pointLight ref={bookLight} position={[0, 3.2, 0.6]} color="#F0B0C8" intensity={1.5} decay={0} />
      </group>
    </Float>
  )
}
