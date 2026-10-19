import { Component, type ReactNode } from 'react'

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export const webglSupported = hasWebGL()

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  failed: boolean
}

/** Renders `fallback` when WebGL is unavailable or a scene throws. */
export default class WebGLBoundary extends Component<Props, State> {
  state: State = { failed: !webglSupported }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null
    return this.props.children
  }
}
