"use client";

import { Component, type ReactNode } from "react";

/** The lessons must stay readable when WebGL is unavailable, so a scene failure renders nothing. */
export default class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
