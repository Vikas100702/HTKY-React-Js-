import { Component } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { logError } from "@/utils/logger";

export class SectionErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    logError("HSKY_SECTION_BOUNDARY_CRASH", error, {
      sectionName: this.props.sectionName || "UnnamedSection",
      componentStack: errorInfo?.componentStack || "",
    });
  }

  componentDidUpdate(prevProps) {
    if (
      this.state.hasError &&
      this.props.resetKey !== undefined &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (typeof this.props.onRetry === "function") {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const title = this.props.fallbackTitle || "Unable to Display Section";
      const description =
        this.props.fallbackMessage ||
        "This section encountered an unexpected issue. You can retry loading it or return to the homepage.";

      return (
        <section
          role="alert"
          aria-live="assertive"
          className="w-full py-12 px-4 sm:px-6 flex items-center justify-center bg-[#FAF8F5]"
        >
          <div className="max-w-md w-full rounded-2xl bg-white border border-red-200/80 p-6 sm:p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 text-[#900000] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[#900000] mb-2">
              {title}
            </h2>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-6">
              {description}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-50 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try Again</span>
              </button>

              {this.props.showHomeButton !== false && (
                <a
                  href="/"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#900000] text-white text-xs font-semibold hover:opacity-95 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                >
                  <Home className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Return Home</span>
                </a>
              )}
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

/**
 * Root-Level Application Error Boundary.
 * Last-resort safety net wrapping the entire React component tree in `main.jsx`.
 */
export class GlobalErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    logError("HSKY_GLOBAL_APP_CRASH", error, {
      componentStack: errorInfo?.componentStack || "",
    });
  }

  handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          aria-live="assertive"
          className="min-h-screen w-full flex items-center justify-center p-6 bg-[#FAF8F5] text-stone-900"
        >
          <div className="max-w-md w-full rounded-2xl bg-white border border-amber-900/15 p-8 text-center shadow-md">
            <div className="w-14 h-14 rounded-full bg-red-50 border border-red-100 text-[#900000] flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              ॐ
            </div>

            <h1 className="text-xl font-bold text-[#900000] mb-2">
              Hindu School of Kentucky
            </h1>

            <p className="text-sm text-stone-600 leading-relaxed mb-6">
              Something went wrong while loading the application. Please refresh
              the page to restore your session.
            </p>

            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#900000] text-white text-xs font-bold uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Application</span>
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
