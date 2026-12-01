import { Component, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Clean up any stale service workers or caches from earlier builds
if (typeof window !== 'undefined') {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
  }
  if ('caches' in window) {
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .catch(() => {});
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#231921] p-6 text-center">
          <div className="flex max-w-sm flex-col items-center gap-4 rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-6 shadow-[0_6px_0_#543847]">
            <h1 className="font-display text-2xl font-bold text-[#543847]">
              Something went wrong
            </h1>
            <p className="text-sm font-semibold text-[#6b5344]">
              Please reload the game to continue.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[44px] cursor-pointer rounded-lg border-[3px] border-[#543847] bg-[#e86101] px-6 py-2 font-display text-base font-bold text-white shadow-[0_4px_0_#543847] hover:bg-[#ff7714]"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
