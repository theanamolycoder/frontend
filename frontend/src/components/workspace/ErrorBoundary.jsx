import React from "react";
import { AlertTriangle, RotateCw } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("Workspace panel crashed:", error, info);
    this.setState({ info });
  }

  reset = () => this.setState({ error: null, info: null });

  render() {
    if (!this.state.error) {
      return (
        <div className="contents" data-testid="error-boundary">
          {this.props.children}
        </div>
      );
    }
    return (
      <div className="h-full w-full flex items-center justify-center p-8" data-testid="error-boundary">
        <div className="max-w-lg border border-red-500/30 bg-red-500/[0.03] p-6" data-testid="error-boundary-fallback">
          <div className="flex items-center gap-2 text-red-500 mb-2">
            <AlertTriangle className="w-4 h-4" />
            <div className="text-[11px] uppercase tracking-[0.16em] font-medium">Panel error</div>
          </div>
          <div className="text-[14px] font-medium mb-2">{this.props.label || "This panel failed to render."}</div>
          <p className="text-[12.5px] text-muted-foreground leading-relaxed mb-4">
            The rest of the workspace is still available. This is usually caused by unexpected data — try reloading the case
            or switching to another tab.
          </p>
          <pre className="text-[11px] font-mono text-muted-foreground bg-background border border-border p-2 max-h-32 overflow-auto mb-4">
            {String(this.state.error?.message || this.state.error)}
          </pre>
          <button
            onClick={this.reset}
            className="border border-border px-3 py-1.5 text-[12px] hover:bg-secondary flex items-center gap-1.5"
            data-testid="error-boundary-retry"
          >
            <RotateCw className="w-3 h-3" /> Retry panel
          </button>
        </div>
      </div>
    );
  }
}
