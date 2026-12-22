"use client";

import { Component, type ReactNode } from "react";

interface ShellBoundaryProps {
  /** What the boundary is drawn again for: the documentation that failed is not the one shown next. */
  resetKey: unknown;
  /** Draws what is shown in place of a documentation that could not be drawn. */
  renderFallback: (problem: unknown) => ReactNode;
  children: ReactNode;
}

interface ShellBoundaryState {
  hasFailed: boolean;
  problem?: unknown;
  /** What the boundary was last drawn for. */
  resetKey: unknown;
}

/**
 * Keeps the studio standing when the documentation cannot be drawn. What is
 * written in the studio may be anything, a configuration no page can be drawn
 * from included, and its user needs the studio to undo it.
 */
export class ShellBoundary extends Component<ShellBoundaryProps, ShellBoundaryState> {
  state: ShellBoundaryState = { hasFailed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromProps(props: ShellBoundaryProps, state: ShellBoundaryState): ShellBoundaryState | null {
    return props.resetKey === state.resetKey ? null : { hasFailed: false, resetKey: props.resetKey };
  }

  static getDerivedStateFromError(problem: unknown): Partial<ShellBoundaryState> {
    return { hasFailed: true, problem };
  }

  render(): ReactNode {
    return this.state.hasFailed ? this.props.renderFallback(this.state.problem) : this.props.children;
  }
}
