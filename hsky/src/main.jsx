import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GlobalErrorBoundary } from "@/components/common/ErrorBoundary";
import { logError } from "@/utils/logger";
import App from "./App.jsx";
import "./index.css";

if (typeof window !== "undefined") {
  window.addEventListener("error", (event) => {
    logError("HSKY_UNHANDLED_WINDOW_ERROR", event.error || event.message, {
      filename: event.filename || "unknown",
      lineno: event.lineno || 0,
      colno: event.colno || 0,
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    logError("HSKY_UNHANDLED_PROMISE_REJECTION", event.reason);
  });
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error(
    "[HSKY_BOOT_CRITICAL] Missing #root mount node in hsky/index.html.",
  );
}

createRoot(rootElement).render(
  <StrictMode>
    <GlobalErrorBoundary>
      <App />
    </GlobalErrorBoundary>
  </StrictMode>,
);
