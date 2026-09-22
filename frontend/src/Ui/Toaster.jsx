import { createContext, useContext, useMemo, useState } from "react";
import { Tooltip } from "./Tooltip";

const ToastContext = createContext(null);

function ToastItem({ toast, onClose }) {
  const tones = {
    success:
      "border-emerald-200 bg-emerald-50 text-emerald-900 shadow-emerald-100",
    error: "border-red-200 bg-red-50 text-red-900 shadow-red-100",
    info: "border-sky-200 bg-sky-50 text-sky-900 shadow-sky-100",
    warning: "border-amber-200 bg-amber-50 text-amber-900 shadow-amber-100",
  };

  return (
    <div
      className={`pointer-events-auto flex w-full items-start justify-between gap-3 rounded-xl border p-3 shadow-lg ${tones[toast.type] ?? tones.info}`}
      role="status"
      aria-live="polite"
    >
      <div className="text-sm font-medium">{toast.message}</div>
      <Tooltip content="Dismiss notification">
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => onClose(toast.id)}
          className="ml-2 text-current opacity-70 transition-opacity hover:opacity-100"
        >
          ×
        </button>
      </Tooltip>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const addToast = (message, type = "info", duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
  };

  const value = useMemo(
    () => ({
      addToast,
      error: (message, duration) => addToast(message, "error", duration),
      success: (message, duration) => addToast(message, "success", duration),
      info: (message, duration) => addToast(message, "info", duration),
      warning: (message, duration) => addToast(message, "warning", duration),
    }),
    [],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return context;
}
