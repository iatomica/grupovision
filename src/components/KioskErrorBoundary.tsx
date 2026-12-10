import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface KioskErrorBoundaryProps {
  children: React.ReactNode;
}

interface KioskErrorBoundaryState {
  hasError: boolean;
  countdown: number;
}

export class KioskErrorBoundary extends React.Component<
  KioskErrorBoundaryProps,
  KioskErrorBoundaryState
> {
  private timer: number | null = null;

  constructor(props: KioskErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, countdown: 5 };
  }

  static getDerivedStateFromError(): KioskErrorBoundaryState {
    return { hasError: true, countdown: 5 };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[KioskErrorBoundary] Recovered from UI error:', error, info);
    this.startAutoRecover();
  }

  componentWillUnmount() {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private startAutoRecover = () => {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      this.setState((prev) => {
        if (prev.countdown <= 1) {
          if (this.timer) {
            window.clearInterval(this.timer);
            this.timer = null;
          }
          return { hasError: false, countdown: 5 };
        }
        return { ...prev, countdown: prev.countdown - 1 };
      });
    }, 1000);
  };

  private handleResetNow = () => {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.setState({ hasError: false, countdown: 5 });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-md">
            <h2 className="text-2xl font-black tracking-tight">
              Reiniciando terminal...
            </h2>
            <p className="text-sm text-slate-300">
              Ocurrió un inconveniente momentáneo en la pantalla. Volviendo al inicio automáticamente en{' '}
              <span className="font-mono font-bold text-[#00A896]">{this.state.countdown}s</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleResetNow}
            className="px-6 py-3.5 bg-[#00A896] hover:bg-[#028090] text-white font-bold rounded-2xl text-sm flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Volver al inicio ahora</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
