import { StrictMode, Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { App, currentRoute, preloadRoute } from "./App";

class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: "monospace" }}>
          <h2>Runtime Error</h2>
          <pre style={{ whiteSpace: "pre-wrap", color: "#dc2626" }}>
            {this.state.error.message}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// The pre-rendered HTML stays on screen until this page's code has loaded,
// then React takes over in one swap.
preloadRoute(currentRoute())
  .catch(() => {})
  .then(() => {
    createRoot(document.getElementById("root")!).render(
      <StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </StrictMode>,
    );
  });
