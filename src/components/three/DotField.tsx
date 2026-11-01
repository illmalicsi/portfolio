import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { simplexNoise3D } from './glsl'
import { prefersReducedMotion } from '../../config/motion'

/**
 * "Signal field" — an interactive dot-matrix terrain.
 * Thousands of points sit on a grid and roll with layered noise. The cursor
 * lifts and lights the dots beneath it, clicks send a shockwave across the
 * field and (in the hero) scrolling glides the camera over the surface.
 */

type Theme = 'dark' | 'light'
export type DotFieldPreset = 'hero' | 'footer'

const COLORS: Record<Theme, { dot: string; accent: string; glow: string; opacity: number }> = {
  dark: { dot: '#b3aea4', accent: '#ff6a33', glow: '#ffd9c7', opacity: 1 },
  light: { dot: '#2a2723', accent: '#e5470f', glow: '#ff7a45', opacity: 0.9 },
}

const PRESETS: Record<
  DotFieldPreset,
  { camera: [number, number, number]; target: [number, number, number]; width: number; depth: number; spacing: number; size: number; fade: number }
> = {
  hero: { camera: [0, 1.7, 5], target: [0, 0.1, -4], width: 30, depth: 26, spacing: 0.2, size: 12, fade: 24 },
  footer: { camera: [0, 3.4, 4.2], target: [0, 0, -2.5], width: 26, depth: 16, spacing: 0.22, size: 11, fade: 15 },
}

const MAX_RIPPLES = 4

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform vec2 uMouse;
  uniform float uMouseStrength;
  uniform vec4 uRipples[${MAX_RIPPLES}];
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uFade;
  uniform float uHalfWidth;
  varying float vHighlight;
  varying float vAlpha;

  ${simplexNoise3D}

  void main() {
    vec3 p = position;
    float t = uTime;

    // Long, slow swells plus a finer chop
    float h = snoise(vec3(p.x * 0.11, p.z * 0.14 - t * 0.1, t * 0.04)) * 0.6;
    h += snoise(vec3(p.x * 0.32 + 3.0, p.z * 0.32 - t * 0.18, t * 0.08)) * 0.14;
    h *= uIntro;

    // Cursor lens
    float d = distance(p.xz, uMouse);
    float lens = exp(-d * d / 1.8) * uMouseStrength;
    h += lens * 0.6;

    // Click shockwaves
    float ring = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 r = uRipples[i];
      if (r.w < 0.5) continue;
      float age = t - r.z;
      float rd = distance(p.xz, r.xy);
      float front = age * 4.2;
      float band = exp(-(rd - front) * (rd - front) * 1.6);
      float fade = exp(-age * 0.75);
      ring += band * fade;
      h += sin((rd - front) * 2.6) * band * fade * 0.4;
    }

    p.y += h;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float hl = clamp(lens * 1.15 + ring * 1.3, 0.0, 1.0);
    vHighlight = hl;

    float depth = -mv.z;
    gl_PointSize = uSize * uPixelRatio * (1.0 + hl * 1.1 + max(h, 0.0) * 0.35) / depth;

    float depthFade = 1.0 - smoothstep(uFade * 0.35, uFade, depth);
    float sideFade = 1.0 - smoothstep(0.6, 1.0, abs(position.x) / uHalfWidth);
    float crest = 0.5 + 0.5 * clamp(h * 0.9 + 0.5, 0.0, 1.0);
    vAlpha = depthFade * sideFade * max(crest, hl);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uDot;
  uniform vec3 uAccent;
  uniform vec3 uGlow;
  uniform float uOpacity;
  varying float vHighlight;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.32, 0.5, d);
    vec3 col = mix(uDot, uAccent, smoothstep(0.04, 0.55, vHighlight));
    col = mix(col, uGlow, smoothstep(0.75, 1.0, vHighlight) * 0.45);
    gl_FragColor = vec4(col, a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`

function Field({ theme, preset }: { theme: Theme; preset: DotFieldPreset }) {
  const cfg = PRESETS[preset]
  const points = useRef<THREE.Points>(null)
  const { camera, gl } = useThree()
  const reduced = useMemo(() => prefersReducedMotion(), [])

  const geometry = useMemo(() => {
    const cols = Math.round(cfg.width / cfg.spacing)
    const rows = Math.round(cfg.depth / cfg.spacing)
    const positions = new Float32Array(cols * rows * 3)
    let k = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        positions[k++] = (c - (cols - 1) / 2) * cfg.spacing
        positions[k++] = 0
        positions[k++] = 2.5 - r * cfg.spacing
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [cfg])

  useEffect(() => () => geometry.dispose(), [geometry])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, -2) },
      uMouseStrength: { value: 0 },
      uRipples: { value: Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uPixelRatio: { value: 1 },
      uSize: { value: cfg.size },
      uFade: { value: cfg.fade },
      uHalfWidth: { value: cfg.width / 2 },
      uDot: { value: new THREE.Color() },
      uAccent: { value: new THREE.Color() },
      uGlow: { value: new THREE.Color() },
      uOpacity: { value: 1 },
    }),
    [cfg]
  )

  useEffect(() => {
    const c = COLORS[theme]
    uniforms.uDot.value.set(c.dot)
    uniforms.uAccent.value.set(c.accent)
    uniforms.uGlow.value.set(c.glow)
    uniforms.uOpacity.value = c.opacity
  }, [theme, uniforms])

  useEffect(() => {
    uniforms.uPixelRatio.value = gl.getPixelRatio()
  }, [gl, uniforms])

  // Aim the camera once per preset
  const baseCam = useMemo(() => new THREE.Vector3(...cfg.camera), [cfg])
  const target = useMemo(() => new THREE.Vector3(...cfg.target), [cfg])
  useEffect(() => {
    camera.position.copy(baseCam)
    camera.lookAt(target)
  }, [camera, baseCam, target])

  // ── Pointer → world-space point on the y=0 plane ──────────────────────────
  const pointer = useRef({ ndc: new THREE.Vector2(), inside: false, lastMove: -Infinity })
  const clicks = useRef<THREE.Vector2[]>([])
  const raycaster = useMemo(() => new THREE.Raycaster(), [])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), [])
  const hit = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const canvas = gl.domElement
    const toNdc = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom
      pointer.current.ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
      pointer.current.inside = inside
      return inside
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      toNdc(e)
      pointer.current.lastMove = performance.now()
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element | null)?.closest('a, button, input, textarea, [role="dialog"]')) return
      if (!toNdc(e)) return
      raycaster.setFromCamera(pointer.current.ndc, camera)
      const p = new THREE.Vector3()
      if (raycaster.ray.intersectPlane(plane, p)) clicks.current.push(new THREE.Vector2(p.x, p.z))
    }
    const onLeave = () => (pointer.current.inside = false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [gl, camera, raycaster, plane])

  const ripples = useRef(0)
  const greeted = useRef(false)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const speed = reduced ? 0.3 : 1
    uniforms.uTime.value += dt * speed
    const t = uniforms.uTime.value

    uniforms.uIntro.value = Math.min(uniforms.uIntro.value + dt * 0.45, 1)
    const intro = 1 - Math.pow(1 - uniforms.uIntro.value, 3)

    // A greeting ripple once the field has settled in
    if (!greeted.current && t > 0.9) {
      greeted.current = true
      clicks.current.push(new THREE.Vector2(preset === 'hero' ? 2.5 : 0, preset === 'hero' ? -2.5 : -1.5))
    }

    // Live cursor, or a slow autonomous wander when idle / on touch devices
    const idle = performance.now() - pointer.current.lastMove > 2600 || !pointer.current.inside
    let mx: number
    let mz: number
    if (!idle) {
      raycaster.setFromCamera(pointer.current.ndc, camera)
      if (raycaster.ray.intersectPlane(plane, hit)) {
        mx = hit.x
        mz = hit.z
      } else {
        mx = uniforms.uMouse.value.x
        mz = uniforms.uMouse.value.y
      }
    } else {
      mx = Math.sin(t * 0.23) * 4.5 + Math.sin(t * 0.61) * 1.2
      mz = -2.6 + Math.cos(t * 0.17) * 1.6
    }
    const k = 1 - Math.pow(0.002, dt)
    uniforms.uMouse.value.x += (mx - uniforms.uMouse.value.x) * k
    uniforms.uMouse.value.y += (mz - uniforms.uMouse.value.y) * k
    uniforms.uMouseStrength.value = THREE.MathUtils.lerp(uniforms.uMouseStrength.value, (idle ? 0.55 : 1) * intro, 1 - Math.pow(0.05, dt))

    // Flush queued clicks into the ring buffer
    while (clicks.current.length) {
      const c = clicks.current.shift()!
      uniforms.uRipples.value[ripples.current % MAX_RIPPLES].set(c.x, c.y, t, 1)
      ripples.current++
    }

    // Camera: gentle parallax, plus a glide forward on scroll in the hero
    const scroll = preset === 'hero' ? Math.min(window.scrollY / window.innerHeight, 1.2) : 0
    const px = state.pointer.x * 0.25
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, baseCam.x + (idle ? 0 : px), 0.04)
    camera.position.y = baseCam.y + scroll * 0.9 + (1 - intro) * 1.2
    camera.position.z = baseCam.z - scroll * 2.2
    camera.lookAt(target.x, target.y - scroll * 0.6, target.z)
  })

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
    </points>
  )
}

interface DotFieldProps {
  theme: Theme
  active: boolean
  preset?: DotFieldPreset
}

export default function DotField({ theme, active, preset = 'hero' }: DotFieldProps) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: PRESETS[preset].camera, fov: 45, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden
    >
      <Field theme={theme} preset={preset} />
    </Canvas>
  )
}
