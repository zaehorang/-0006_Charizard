import { Component, type ErrorInfo, type ReactNode } from "react";
import { OverflowError } from "./runtime/OverflowError";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error?: Error;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {};

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Slide render failed", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const detail =
      error instanceof OverflowError ? JSON.stringify(error.details, null, 2) : error.message;
    return (
      <section className="error-slide" data-overflow-error>
        <h1>슬라이드 용량을 초과했습니다</h1>
        <pre>{detail}</pre>
      </section>
    );
  }
}
