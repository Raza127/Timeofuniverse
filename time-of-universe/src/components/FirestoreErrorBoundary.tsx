import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class FirestoreErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let parsedMsg = error.message || 'Unexpected error in Cosmic Blog service.';
    try {
      const info = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (info && info.error) {
        parsedMsg = `${info.error} (${info.operationType ?? 'operation'} on ${info.path ?? 'collection'})`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: parsedMsg };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('FirestoreErrorBoundary caught:', error, info);
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="bg-[#0B1221] border border-amber-500/40 rounded-xl p-6 text-slate-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-base font-semibold text-white">
                Daily Cosmic Blog Connection Alert
              </h3>
              <p className="text-xs text-slate-300 mt-1 break-words font-mono">
                {this.state.message}
              </p>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry Connection
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
