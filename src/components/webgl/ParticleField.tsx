import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { heroVertex, heroFragment } from '@/shaders/heroParticles'

export type HeroUniforms = {
  uTime: { value: number }
  uMorphTerrace: { value: number }
  uMorphLevel: { value: number }
  uScroll: { value: number }
  uSize: { value: number }
  uPixelRatio: { value: number }
  uPointer: { value: THREE.Vector3 }
  uPointerActive: { value: number }
  uColorRain: { value: THREE.Color }
  uColorSand: { value: THREE.Color }
  uColorBrass: { value: THREE.Color }
}

export function createHeroUniforms(): HeroUniforms {
  return {
    uTime: { value: 0 },
    uMorphTerrace: { value: 0 },
    uMorphLevel: { value: 0 },
    uScroll: { value: 0 },
    uSize: { value: 4.2 },
    uPixelRatio: { value: 1 },
    uPointer: { value: new THREE.Vector3(0, 0, 999) },
    uPointerActive: { value: 0 },
    uColorRain: { value: new THREE.Color('#5e7480') },
    uColorSand: { value: new THREE.Color('#eae3d3') },
    uColorBrass: { value: new THREE.Color('#c9a24b') },
  }
}

/* ------------------------------------------------------------------ */
/* position buffers                                                    */
/* ------------------------------------------------------------------ */

function buildRain(count: number): Float32Array {
  const arr = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    arr[i * 3] = (Math.random() - 0.5) * 26
    arr[i * 3 + 1] = Math.random() * 16
    arr[i * 3 + 2] = (Math.random() - 0.5) * 13
  }
  return arr
}

/**
 * Stepped reservoir: 5 nested rectangular rims rising outward (contour
 * lines of the tank), plus the bisokotuwa valve tower as stacked rings.
 */
function buildTerraces(count: number): Float32Array {
  const arr = new Float32Array(count * 3)
  const towerCount = Math.floor(count * 0.08)
  const rimCount = count - towerCount

  const levels = 5
  // perimeter of level i, used to distribute points evenly by length
  const perims: number[] = []
  let total = 0
  for (let i = 0; i < levels; i++) {
    const wx = 3.4 + i * 1.7
    const wz = 1.7 + i * 0.95
    const p = 4 * (wx + wz)
    perims.push(p)
    total += p
  }

  let idx = 0
  for (let i = 0; i < levels; i++) {
    const wx = 3.4 + i * 1.7
    const wz = 1.7 + i * 0.95
    const y = 0.32 + i * 0.42
    const n = i === levels - 1 ? rimCount - idx : Math.floor((perims[i] / total) * rimCount)
    for (let j = 0; j < n && idx < rimCount; j++, idx++) {
      // walk the rectangle perimeter; jitter keeps it hand-drawn, not CAD-cold
      const t = Math.random() * (2 * (wx + wz) * 2)
      let x: number, z: number
      const half = 2 * (wx + wz)
      const s = t % half
      if (s < 2 * wx) {
        x = -wx + s
        z = t < half ? wz : -wz
      } else {
        x = s - 2 * wx < wz ? wx : -wx
        z = -wz + ((s - 2 * wx) % (2 * wz))
      }
      arr[idx * 3] = x + (Math.random() - 0.5) * 0.12
      arr[idx * 3 + 1] = y + (Math.random() - 0.5) * 0.06
      arr[idx * 3 + 2] = z + (Math.random() - 0.5) * 0.12
    }
  }

  // bisokotuwa — the ancient valve tower, stacked point rings
  for (let i = 0; i < towerCount; i++) {
    const k = rimCount + i
    const ring = Math.floor(i / Math.max(1, Math.floor(towerCount / 22)))
    const angle = Math.random() * Math.PI * 2
    const r = 0.38 + (Math.random() - 0.5) * 0.05
    arr[k * 3] = 5.4 + Math.cos(angle) * r
    arr[k * 3 + 1] = 0.15 + ring * 0.13
    arr[k * 3 + 2] = -1.1 + Math.sin(angle) * r
  }
  return arr
}

function buildLevel(count: number): Float32Array {
  const arr = new Float32Array(count * 3)
  const aspect = 26 / 13
  const nz = Math.max(2, Math.round(Math.sqrt(count / aspect)))
  const nx = Math.max(2, Math.ceil(count / nz))
  let i = 0
  for (let ix = 0; ix < nx && i < count; ix++) {
    for (let iz = 0; iz < nz && i < count; iz++, i++) {
      arr[i * 3] = (ix / (nx - 1) - 0.5) * 26 + (Math.random() - 0.5) * 0.18
      arr[i * 3 + 1] = 0
      arr[i * 3 + 2] = (iz / (nz - 1) - 0.5) * 13 + (Math.random() - 0.5) * 0.18
    }
  }
  return arr
}

/* ------------------------------------------------------------------ */

const WATER_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const pointerTarget = new THREE.Vector3(0, 0, 999)

type Props = {
  uniforms: HeroUniforms
  count: number
  interactive: boolean
  onFirstFrame?: () => void
}

export function ParticleField({ uniforms, count, interactive, onFirstFrame }: Props) {
  const pointsRef = useRef<THREE.Points>(null)
  const firstFrameFired = useRef(false)

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const seeds = new Float32Array(count * 4)
    for (let i = 0; i < count * 4; i++) seeds[i] = Math.random()
    geo.setAttribute('position', new THREE.BufferAttribute(buildRain(count), 3))
    geo.setAttribute('aRain', new THREE.BufferAttribute(buildRain(count), 3))
    geo.setAttribute('aTerrace', new THREE.BufferAttribute(buildTerraces(count), 3))
    geo.setAttribute('aLevel', new THREE.BufferAttribute(buildLevel(count), 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
    // particles roam the whole stage; skip per-frame culling math
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, 0), 40)
    return geo
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: heroVertex,
        fragmentShader: heroFragment,
        uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms],
  )

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useFrame((state, delta) => {
    if (!firstFrameFired.current) {
      firstFrameFired.current = true
      onFirstFrame?.()
    }
    uniforms.uTime.value += delta
    uniforms.uPixelRatio.value = state.gl.getPixelRatio()

    if (!interactive) return
    // pointer → water plane, spring-damped so the ripple has momentum
    const hit = state.raycaster.ray.intersectPlane(WATER_PLANE, pointerTarget)
    const p = uniforms.uPointer.value
    if (hit) {
      p.x = THREE.MathUtils.damp(p.x, pointerTarget.x, 4, delta)
      p.z = THREE.MathUtils.damp(p.z, pointerTarget.z, 4, delta)
      uniforms.uPointerActive.value = THREE.MathUtils.damp(uniforms.uPointerActive.value, 1, 4, delta)
    } else {
      uniforms.uPointerActive.value = THREE.MathUtils.damp(uniforms.uPointerActive.value, 0, 4, delta)
    }
  })

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />
}
