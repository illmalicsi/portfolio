import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { simplexNoise3D } from './glsl'
import { prefersReducedMotion } from '../../config/motion'

type Theme = 'dark' | 'light'

const PALETTES: Record<Theme, { base: string; a: string; b: string; c: string; particle: string }> = {
  dark: { base: '#0c0e1a', a: '#7d95ff', b: '#b28cff', c: '#6ee7f2', particle: '#a9b8ff' },
  light: { base: '#e4e8ff', a: '#3a5bff', b: '#8b5cf6', c: '#06b6d4', particle: '#3a5bff' },
}

/* ── Displaced "liquid metal" form ───────────────────────────────────────── */

const blobVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uFreq;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vNoise;

  ${simplexNoise3D}

  float displace(vec3 p) {
    return snoise(p * uFreq + vec3(uTime * 0.18)) * uAmp
         + snoise(p * uFreq * 1.8 - vec3(uTime * 0.12)) * uAmp * 0.08;
  }

  vec3 displaced(vec3 p) {
    return p + normalize(p) * displace(p);
  }

  void main() {
    vec3 n = normalize(position);
    vec3 t = normalize(cross(n, abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
    vec3 b = normalize(cross(n, t));

    float eps = 0.012;
    vec3 p0 = displaced(position);
    vec3 p1 = displaced(position + t * eps);
    vec3 p2 = displaced(position + b * eps);
    vec3 dn = normalize(cross(p1 - p0, p2 - p0));

    vNoise = displace(position) / max(uAmp, 0.0001);
    vNormal = normalize(normalMatrix * dn);
    vec4 mv = modelViewMatrix * vec4(p0, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`

const blobFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBase;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uLight;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vNoise;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(-vViewPos);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 2.0);

    vec3 L = normalize(vec3(0.5, 0.8, 0.6));
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(reflect(-L, n), v), 0.0), 40.0);

    // Thin-film style iridescence driven by noise + viewing angle
    float t = vNoise * 0.35 + fres * 0.9 + uTime * 0.04;
    vec3 irid = mix(uColorA, uColorB, smoothstep(0.15, 0.85, sin(t * 6.2831) * 0.5 + 0.5));
    irid = mix(irid, uColorC, smoothstep(0.55, 1.0, fres) * 0.55);

    vec3 col = uBase * (0.45 + 0.55 * diff);
    col = mix(col, irid, 0.18 + fres * 0.82);
    col += spec * mix(0.45, 0.25, uLight);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/* ── Ambient particle field ──────────────────────────────────────────────── */

const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.25 + aPhase) * 0.08;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z);
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase * 3.0));
  }
`

const pointsFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`

const PARTICLE_COUNT = 1600

function useWindowPointer() {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
  return pointer
}

function Scene({ theme }: { theme: Theme }) {
  const group = useRef<THREE.Group>(null)
  const blob = useRef<THREE.Mesh>(null)
  const points = useRef<THREE.Points>(null)
  const pointer = useWindowPointer()
  const { viewport, gl } = useThree()
  const reduced = useMemo(() => prefersReducedMotion(), [])

  const blobUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.28 },
      uFreq: { value: 0.55 },
      uBase: { value: new THREE.Color() },
      uColorA: { value: new THREE.Color() },
      uColorB: { value: new THREE.Color() },
      uColorC: { value: new THREE.Color() },
      uLight: { value: 0 },
    }),
    []
  )

  const pointUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 26 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uColor: { value: new THREE.Color() },
      uOpacity: { value: 0.8 },
    }),
    []
  )

  const particleGeometry = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const scales = new Float32Array(PARTICLE_COUNT)
    const phases = new Float32Array(PARTICLE_COUNT)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Uniformly distributed in a spherical shell
      const r = 2.4 + Math.pow(Math.random(), 0.7) * 5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7
      positions[i * 3 + 2] = r * Math.cos(phi)
      scales[i] = 0.3 + Math.random() * 0.9
      phases[i] = Math.random() * Math.PI * 2
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    return geo
  }, [])

  useEffect(() => () => particleGeometry.dispose(), [particleGeometry])

  useEffect(() => {
    const p = PALETTES[theme]
    blobUniforms.uBase.value.set(p.base)
    blobUniforms.uColorA.value.set(p.a)
    blobUniforms.uColorB.value.set(p.b)
    blobUniforms.uColorC.value.set(p.c)
    blobUniforms.uLight.value = theme === 'light' ? 1 : 0
    pointUniforms.uColor.value.set(p.particle)
    pointUniforms.uOpacity.value = theme === 'light' ? 0.55 : 0.8
    if (points.current) {
      const mat = points.current.material as THREE.ShaderMaterial
      mat.blending = theme === 'light' ? THREE.NormalBlending : THREE.AdditiveBlending
      mat.needsUpdate = true
    }
  }, [theme, blobUniforms, pointUniforms])

  useEffect(() => {
    pointUniforms.uPixelRatio.value = gl.getPixelRatio()
  }, [gl, pointUniforms])

  const isWide = viewport.width > 7
  const baseX = isWide ? viewport.width * 0.27 : 0
  const baseY = isWide ? 0 : viewport.height * 0.12
  const baseScale = isWide ? 0.78 : 0.62

  const intro = useRef(0)
  const lastPointer = useRef({ x: 0, y: 0 })
  const energy = useRef(0)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const speed = reduced ? 0.25 : 1
    const t = state.clock.elapsedTime * speed

    blobUniforms.uTime.value = t
    pointUniforms.uTime.value = t

    // Pointer velocity briefly excites the surface
    const px = pointer.current.x
    const py = pointer.current.y
    const v = Math.hypot(px - lastPointer.current.x, py - lastPointer.current.y)
    lastPointer.current = { x: px, y: py }
    energy.current = THREE.MathUtils.lerp(energy.current, Math.min(v * 12, 1), 0.06)
    blobUniforms.uAmp.value = 0.2 + energy.current * 0.12

    const scrollProgress = Math.min(window.scrollY / window.innerHeight, 1.5)
    intro.current = Math.min(intro.current + dt * 0.7, 1)
    const eased = 1 - Math.pow(1 - intro.current, 3)

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, px * 0.35, 0.05)
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -py * 0.2, 0.05)
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, baseX + px * 0.15, 0.06)
      group.current.position.y = baseY + scrollProgress * 1.6
    }

    if (blob.current) {
      blob.current.rotation.y += dt * 0.12 * speed
      blob.current.rotation.z += dt * 0.04 * speed
      const s = baseScale * eased * (1 - scrollProgress * 0.15)
      blob.current.scale.setScalar(s)
    }

    if (points.current) {
      points.current.rotation.y += dt * 0.02 * speed
      points.current.position.y = -scrollProgress * 0.8
    }
  })

  return (
    <>
      <group ref={group}>
        <mesh ref={blob}>
          <icosahedronGeometry args={[1.45, 40]} />
          <shaderMaterial vertexShader={blobVertex} fragmentShader={blobFragment} uniforms={blobUniforms} />
        </mesh>
      </group>
      <points ref={points} geometry={particleGeometry}>
        <shaderMaterial
          vertexShader={pointsVertex}
          fragmentShader={pointsFragment}
          uniforms={pointUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  )
}

interface HeroSceneProps {
  theme: Theme
  active: boolean
}

export default function HeroScene({ theme, active }: HeroSceneProps) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden
    >
      <Scene theme={theme} />
    </Canvas>
  )
}
