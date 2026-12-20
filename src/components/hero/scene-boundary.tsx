"use client";

import { Component, type ReactNode } from "react";

interface SceneBoundaryProps {
  children: ReactNode;
}

interface SceneBoundaryState {
  failed: boolean;
}

/**
 * Keeps a failed 3D scene (shader, context or chunk-load error) from breaking
 * the page. It renders nothing on failure, so the static poster behind it
 * simply stays visible.
 */
export class SceneBoundary extends Component<
  SceneBoundaryProps,
  SceneBoundaryState
> {
  state: SceneBoundaryState = { failed: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("Hero 3D scene failed; showing static poster.", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
