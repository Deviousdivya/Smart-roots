import { Component, type ErrorInfo, type ReactNode } from "react";

/** Catches a rendering crash anywhere below it and shows a calm recovery screen instead of a blank page. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // never log the student's answers: only the error and where it happened
    console.error("Smartroots crashed:", error.message, info.componentStack?.split("\n")[1]?.trim());
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="container-page py-24 text-center" role="alert">
        <h1 className="text-3xl font-extrabold">Something went wrong</h1>
        <p className="mt-3 text-muted">The page hit a problem. Your answers are saved in this browser, so reloading will not lose them.</p>
        <button className="btn btn-primary mt-6" onClick={() => window.location.assign("/")}>Back to the home page</button>
      </div>
    );
  }
}
