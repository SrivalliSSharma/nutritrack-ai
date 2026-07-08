"use client";

import React, { useState, useEffect } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

export type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  title?: string;
}

type Listener = (toasts: Toast[]) => void;
let toastListeners: Listener[] = [];
let toasts: Toast[] = [];

export function toast(message: string, type: ToastType = "info", title?: string) {
  const id = Math.random().toString(36).substring(7);
  toasts = [...toasts, { id, message, type, title }];
  toastListeners.forEach((listener) => listener(toasts));

  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    toastListeners.forEach((listener) => listener(toasts));
  }, 4000);
}

toast.success = (message: string, title?: string) => toast(message, "success", title);
toast.error = (message: string, title?: string) => toast(message, "error", title);
toast.info = (message: string, title?: string) => toast(message, "info", title);
toast.warning = (message: string, title?: string) => toast(message, "warning", title);

export function Toaster() {
  const [activeToasts, setActiveToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const listener: Listener = (newToasts) => {
      setActiveToasts(newToasts);
    };
    toastListeners.push(listener);
    // Initialize with current toasts
    setActiveToasts(toasts);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener);
    };
  }, []);

  if (activeToasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full p-4 pointer-events-none">
      {activeToasts.map((t) => {
        const icons = {
          success: <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />,
          error: <AlertCircle className="h-5 w-5 text-destructive shrink-0" />,
          info: <Info className="h-5 w-5 text-teal-500 shrink-0" />,
          warning: <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />,
        };

        return (
          <div
            key={t.id}
            className="flex items-start gap-3 p-4 rounded-xl border bg-card text-card-foreground shadow-lg glass-card animate-in slide-in-from-bottom-5 duration-200 pointer-events-auto"
          >
            {icons[t.type]}
            <div className="flex-1">
              {t.title && <h4 className="font-semibold text-sm mb-0.5">{t.title}</h4>}
              <p className="text-sm text-muted-foreground leading-normal">{t.message}</p>
            </div>
            <button
              onClick={() => {
                toasts = toasts.filter((item) => item.id !== t.id);
                toastListeners.forEach((l) => l(toasts));
              }}
              className="text-muted-foreground hover:text-foreground rounded-full p-0.5 transition-colors shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default toast;
