"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type ToastTone = "success" | "error";

type ToastItem = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastContextValue = {
  success: (message: string) => void;
  error: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let bridge: ToastContextValue | null = null;

/** Imperative toast for non-React call sites (e.g. API unauthorized handler). */
export function pushToast(tone: ToastTone, message: string) {
  if (bridge) {
    if (tone === "error") bridge.error(message);
    else bridge.success(message);
    return;
  }
  try {
    sessionStorage.setItem("dossier.pending-toast", JSON.stringify({ tone, message }));
  } catch {
    // ignore
  }
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const push = useCallback((tone: ToastTone, message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4600);
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      success: (message) => push("success", message),
      error: (message) => push("error", message),
    }),
    [push],
  );

  useEffect(() => {
    bridge = value;
    try {
      const raw = sessionStorage.getItem("dossier.pending-toast");
      if (raw) {
        sessionStorage.removeItem("dossier.pending-toast");
        const parsed = JSON.parse(raw) as { tone?: ToastTone; message?: string };
        if (parsed?.message && (parsed.tone === "error" || parsed.tone === "success")) {
          push(parsed.tone, parsed.message);
        }
      }
    } catch {
      // ignore
    }
    return () => {
      if (bridge === value) bridge = null;
    };
  }, [value, push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => (
          <p key={toast.id} className={`toast toast-${toast.tone}`} role={toast.tone === "error" ? "alert" : "status"}>
            {toast.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}
