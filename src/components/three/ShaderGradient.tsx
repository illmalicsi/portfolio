import { useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { simplexNoise3D } from './glsl'
import { prefersReducedMotion } from '../../config/motion'

type Theme = 'dark' | 'light'

const PALETTES: Record<Theme, [string, string, string, string]> = {
  dark: ['#08080a', '#141c52', '#2c2170', '#163f5e'],
  light: ['#fafaf9', '#dce3ff', '#e8e0ff', '#d6f2f8'],
}

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Domain-warped simplex noise mapped onto a four-stop palette
const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec3 uC0;
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uC3;
  varying vec2 vUv;

  ${simplexNoise3D}

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0) * 0.8;
    float t = uTime * 0.06;

    vec2 q = vec2(snoise(vec3(p, t)), snoise(vec3(p + 4.3, t)));
    float n = snoise(vec3(p + q * 0.9, t * 1.3)) * 0.5 + 0.5;
    float n2 = snoise(vec3(p * 1.7 - q, t + 9.0)) * 0.5 + 0.5;

    vec3 col = mix(uC0, uC1, smoothstep(0.25, 0.75, n));
    col = mix(col, uC2, smoothstep(0.55, 0.95, n2) * 0.8);
    col = mix(col, uC3, smoothstep(0.7, 1.0, n * n2 * 1.6) * 0.6);

    // Fade into the page background at the top so the section blends in
    col = mix(uC0, col, smoothstep(1.0, 0.35, uv.y));

    // Fine dither to avoid banding
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) / 255.0;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

function GradientPlane({ theme }: { theme: Theme }) {
  const reduced = useMemo(() => prefersReducedMotion(), [])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uC0: { value: new THREE.Color() },
      uC1: { value: new THREE.Color() },
      uC2: { value: new THREE.Color() },
      uC3: { value: new THREE.Color() },
    }),
    []
  )

  useEffect(() => {
    const [c0, c1, c2, c3] = PALETTES[theme]
    uniforms.uC0.value.set(c0)
    uniforms.uC1.value.set(c1)
    uniforms.uC2.value.set(c2)
    uniforms.uC3.value.set(c3)
  }, [theme, uniforms])

  useFrame((state, delta) => {
    uniforms.uTime.value += delta * (reduced ? 0.2 : 1)
    uniforms.uResolution.value.set(state.size.width, state.size.height)
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthWrite={false} />
    </mesh>
  )
}

export default function ShaderGradient({ theme, active }: { theme: Theme; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: false }}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden
    >
      <GradientPlane theme={theme} />
    </Canvas>
  )
}
