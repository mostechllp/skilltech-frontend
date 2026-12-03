"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error boundary caught:", error);

    const msg = error?.message || "";
    const isRecoverableClientError =
      error?.name === "ChunkLoadError" ||
      msg.includes("Loading chunk") ||
      msg.includes("insertBefore") ||
      msg.includes("removeChild");

    if (isRecoverableClientError && typeof window !== "undefined") {
      const key = "st_auto_reload_ts";
      const lastReload = Number(sessionStorage.getItem(key) || "0");
      const now = Date.now();
      // Auto-reload at most once every 15 seconds to avoid infinite loops
      if (now - lastReload > 15000) {
        sessionStorage.setItem(key, String(now));
        window.location.reload();
      }
    }
  }, [error]);

  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        textAlign: "center",
      }}
    >
      <h2 style={{ color: "#3351a3", fontWeight: 700, marginBottom: "12px" }}>
        Something went wrong
      </h2>
      <p style={{ color: "#64748b", maxWidth: "460px", marginBottom: "24px" }}>
        We encountered a temporary issue while loading this section. Please try
        refreshing the page.
      </p>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            background: "#3351a3",
            color: "#fff",
            border: "none",
            borderRadius: "999px",
            padding: "10px 24px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Try Again
        </button>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            background: "#e5097f",
            color: "#fff",
            border: "none",
            borderRadius: "999px",
            padding: "10px 24px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Reload Page
        </button>
      </div>
    </div>
  );
}
