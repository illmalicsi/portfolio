import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Cursor-following WebGL image preview for the project index.
 * A single full-screen canvas (orthographic, pixel units) draws one plane that
 * bends with cursor velocity, splits RGB channels while moving and cross-fades
 * between project images with a soft noise wipe.
 */

const PLANE_W = 380
const PLANE_H = 250

const vertex = /* glsl */ `
  uniform vec2 uVelocity;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float bendX = sin(uv.y * 3.14159);
    float bendY = sin(uv.x * 3.14159);
    p.x -= bendX * uVelocity.x * 0.0009;
    p.y -= bendY * uVelocity.y * 0.0009;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uAspectA;
  uniform float uAspectB;
  uniform float uPlaneAspect;
  uniform float uMix;
  uniform float uOpacity;
  uniform vec2 uVelocity;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, float imageAspect) {
    vec2 scale = uPlaneAspect > imageAspect
      ? vec2(1.0, imageAspect / uPlaneAspect)
      : vec2(uPlaneAspect / imageAspect, 1.0);
    return (uv - 0.5) * scale + 0.5;
  }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  vec3 sampleRGB(sampler2D tex, vec2 uv, vec2 shift) {
    return vec3(
      texture2D(tex, uv + shift).r,
      texture2D(tex, uv).g,
      texture2D(tex, uv - shift).b
    );
  }

  float roundedBox(vec2 uv, vec2 size, float r) {
    vec2 q = abs(uv - 0.5) * size - (size * 0.5 - r);
    return length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 shift = clamp(uVelocity * 0.00025, -0.02, 0.02);
    vec3 a = sampleRGB(uTexA, coverUv(vUv, uAspectA), shift);
    vec3 b = sampleRGB(uTexB, coverUv(vUv, uAspectB), shift);

    // Diagonal wipe with a little grain on the edge
    float edge = vUv.x * 0.6 + (1.0 - vUv.y) * 0.4 + hash(floor(vUv * 60.0)) * 0.08;
    float m = smoothstep(edge - 0.1, edge, uMix * 1.2);
    vec3 col = mix(a, b, m);

    float d = roundedBox(vUv, vec2(${PLANE_W.toFixed(1)}, ${PLANE_H.toFixed(1)}), 14.0);
    float mask = 1.0 - smoothstep(-1.0, 0.5, d);

    gl_FragColor = vec4(col, uOpacity * mask);
    #include <colorspace_fragment>
  }
`

interface PlaneProps {
  images: string[]
  activeIndex: number | null
}

function PreviewPlane({ images, activeIndex }: PlaneProps) {
  const mesh = useRef<THREE.Mesh>(null)
  const { size } = useThree()

  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return images.map((src) => {
      const tex = loader.load(src)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.minFilter = THREE.LinearFilter
      tex.generateMipmaps = false
      return tex
    })
  }, [images])

  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])

  const uniforms = useMemo(
    () => ({
      uTexA: { value: textures[0] },
      uTexB: { value: textures[0] },
      uAspectA: { value: 1.5 },
      uAspectB: { value: 1.5 },
      uPlaneAspect: { value: PLANE_W / PLANE_H },
      uMix: { value: 1 },
      uOpacity: { value: 0 },
      uVelocity: { value: new THREE.Vector2() },
    }),
    [textures]
  )

  const aspectOf = (tex: THREE.Texture) => {
    const img = tex.image as HTMLImageElement | undefined
    return img && img.width ? img.width / img.height : 1.5
  }

  // Swap textures when the hovered row changes
  const shown = useRef<number | null>(null)
  useEffect(() => {
    if (activeIndex === null || activeIndex === shown.current) return
    if (shown.current === null) {
      uniforms.uTexA.value = textures[activeIndex]
      uniforms.uTexB.value = textures[activeIndex]
      uniforms.uMix.value = 1
    } else {
      uniforms.uTexA.value = uniforms.uTexB.value
      uniforms.uTexB.value = textures[activeIndex]
      uniforms.uMix.value = 0
    }
    shown.current = activeIndex
  }, [activeIndex, textures, uniforms])

  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const hasPointer = useRef(false)
  const velocity = useMemo(() => new THREE.Vector2(), [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX - window.innerWidth / 2 + PLANE_W * 0.35
      target.current.y = window.innerHeight / 2 - e.clientY
      if (!hasPointer.current) {
        current.current = { ...target.current }
        hasPointer.current = true
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((_, delta) => {
    const m = mesh.current
    if (!m) return
    const k = 1 - Math.pow(0.0008, delta)

    // Keep the plane on-screen
    const maxX = size.width / 2 - PLANE_W / 2 - 16
    const maxY = size.height / 2 - PLANE_H / 2 - 16
    const tx = THREE.MathUtils.clamp(target.current.x, -maxX, maxX)
    const ty = THREE.MathUtils.clamp(target.current.y, -maxY, maxY)

    const prevX = current.current.x
    const prevY = current.current.y
    current.current.x += (tx - current.current.x) * k
    current.current.y += (ty - current.current.y) * k
    m.position.set(current.current.x, current.current.y, 0)

    const vx = (current.current.x - prevX) / Math.max(delta, 1 / 120)
    const vy = (current.current.y - prevY) / Math.max(delta, 1 / 120)
    uniforms.uVelocity.value.lerp(velocity.set(vx * 0.02, vy * 0.02), 0.2)
    m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, THREE.MathUtils.clamp(-vx * 0.00004, -0.12, 0.12), 0.1)

    const visible = activeIndex !== null
    uniforms.uOpacity.value = THREE.MathUtils.lerp(uniforms.uOpacity.value, visible ? 1 : 0, 1 - Math.pow(0.0001, delta))
    const scale = 0.85 + uniforms.uOpacity.value * 0.15
    m.scale.set(PLANE_W * scale, PLANE_H * scale, 1)

    uniforms.uMix.value = Math.min(uniforms.uMix.value + delta * 2.2, 1)
    uniforms.uAspectA.value = aspectOf(uniforms.uTexA.value)
    uniforms.uAspectB.value = aspectOf(uniforms.uTexB.value)
  })

  return (
    <mesh ref={mesh}>
      <planeGeometry args={[1, 1, 24, 24]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  )
}

export default function ProjectPreview({ images, activeIndex }: PlaneProps) {
  return (
    <Canvas
      orthographic
      dpr={[1, 2]}
      camera={{ position: [0, 0, 10], zoom: 1 }}
      gl={{ antialias: true, alpha: true }}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 30 }}
      aria-hidden
    >
      <PreviewPlane images={images} activeIndex={activeIndex} />
    </Canvas>
  )
}
