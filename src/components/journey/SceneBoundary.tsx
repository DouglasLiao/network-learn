"use client"

import { Component, type ReactNode } from "react"

/** The lessons must stay readable when WebGL is unavailable, so a scene failure only removes the scene. */
export default class SceneBoundary extends Component<{ children: ReactNode, fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
