import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "Unexpected application error.",
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("App ErrorBoundary caught:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F9F5] dark:bg-[#0D1611] text-[#142018] dark:text-[#ECF2ED] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#142019] rounded-2xl border border-[#E2E6DC] dark:border-[#24382C] p-6 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FEF2F2] dark:bg-[#3A1616] text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-display font-bold">Something went wrong</h1>
            <p className="text-sm text-[#4A5D50] dark:text-[#9CB0A3]">
              Your saved local farm records are safe. Reload the screen to continue using
              KrishiPulse.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4D35] text-white text-sm font-semibold hover:bg-[#143D29] cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload KrishiPulse</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
