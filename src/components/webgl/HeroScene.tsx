import { useState, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'
import { ParticleField, type HeroUniforms } from './ParticleField'

const DESKTOP_COUNT = 18000
const MOBILE_COUNT = Math.floor(DESKTOP_COUNT / 3)

export type HeroSceneHandle = {
  /** scroll handoff progress 0..1, written by ScrollTrigger, read per-frame */
  scroll: { value: number }
}

type Props = {
  uniforms: HeroUniforms
  handle: HeroSceneHandle
  eventSourceRef: RefObject<HTMLElement | null>
  isMobile: boolean
  reduced: boolean
  active: boolean
  onFirstFrame?: () => void
}

/** Camera tilts down toward the water as the page scrolls — the handoff. */
function CameraRig({ handle, reduced }: { handle: HeroSceneHandle; reduced: boolean }) {
  const camera = useThree((s) => s.camera)
  const lookAt = useRef(new THREE.Vector3(0, 1.1, 0))

  useFrame(() => {
    if (reduced) return
    const p = handle.scroll.value
    camera.position.set(0, 2.6 + p * 3.4, 10.5 - p * 2.5)
    lookAt.current.set(0, 1.1 - p * 1.1, p * 1.5)
    camera.lookAt(lookAt.current)
  })
  return null
}

export function HeroScene({ uniforms, handle, eventSourceRef, isMobile, reduced, active, onFirstFrame }: Props) {
  // CLAUDE.md degradation chain: 0 full → 1 drop CA → 2 halve particles → 3 drop Bloom
  const [degrade, setDegrade] = useState(0)

  const count = Math.floor((isMobile ? MOBILE_COUNT : DESKTOP_COUNT) * (degrade >= 2 ? 0.5 : 1))
  const showCA = !isMobile && degrade < 1 && !reduced
  const showBloom = degrade < 3

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: true }}
      camera={{ fov: 42, near: 0.1, far: 60, position: [0, 2.6, 10.5] }}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      eventSource={eventSourceRef as RefObject<HTMLElement>}
      eventPrefix="client"
      style={{ background: 'transparent' }}
    >
      <PerformanceMonitor
        // default lower bound (50) tolerates 51fps forever; the gate is 60
        bounds={(refreshRate) => [Math.min(57, refreshRate - 3), Math.min(60, refreshRate)]}
        flipflops={3}
        onDecline={() => setDegrade((d) => Math.min(d + 1, 3))}
        onFallback={() => setDegrade(3)}
      >
        <CameraRig handle={handle} reduced={reduced} />
        <ParticleField
          uniforms={uniforms}
          count={count}
          interactive={!isMobile && !reduced}
          onFirstFrame={onFirstFrame}
        />
        {showBloom && showCA && (
          <EffectComposer>
            <Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
            <ChromaticAberration offset={[0.0009, 0.0006]} />
          </EffectComposer>
        )}
        {showBloom && !showCA && (
          <EffectComposer>
            <Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
          </EffectComposer>
        )}
      </PerformanceMonitor>
    </Canvas>
  )
}
