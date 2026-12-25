import { Component, type ReactNode } from 'react';

// Shows a way out instead of a blank page if something fails to draw.
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>Something went wrong on this page.</p>
        <button className="btn-secondary" onClick={() => { localStorage.removeItem('portfolio-content-v2'); location.assign('/'); }}>
          Reload
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
