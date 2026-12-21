"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary caught:", error);

    const msg = error?.message || "";
    const isRecoverableClientError =
      error?.name === "ChunkLoadError" ||
      msg.includes("Loading chunk") ||
      msg.includes("insertBefore") ||
      msg.includes("removeChild");

    if (isRecoverableClientError && typeof window !== "undefined") {
      const key = "st_global_auto_reload_ts";
      const lastReload = Number(sessionStorage.getItem(key) || "0");
      const now = Date.now();
      if (now - lastReload > 15000) {
        sessionStorage.setItem(key, String(now));
        window.location.reload();
      }
    }
  }, [error]);

  return (
    <html>
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "#f8fafc",
          color: "#1e293b",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "36px 28px",
            maxWidth: "460px",
            width: "100%",
            textAlign: "center",
            boxShadow: "0 10px 30px rgba(51, 81, 163, 0.1)",
          }}
        >
          <h2 style={{ color: "#3351a3", margin: "0 0 10px", fontSize: "22px" }}>
            Skill Tech
          </h2>
          <p style={{ color: "#64748b", margin: "0 0 24px", fontSize: "14px", lineHeight: 1.6 }}>
            A temporary display issue occurred. Click below to reload the page.
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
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
              Reload Page
            </button>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                background: "#eef2fb",
                color: "#3351a3",
                border: "none",
                borderRadius: "999px",
                padding: "10px 20px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Retry
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
