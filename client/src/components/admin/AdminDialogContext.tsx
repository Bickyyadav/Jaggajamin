"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CloseIcon } from "@/components/icons/Icons";

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
}

interface ActiveConfirm extends Required<ConfirmOptions> {
  resolve: (accepted: boolean) => void;
}

interface ToastItem {
  id: number;
  message: string;
  tone: "success" | "error";
}

interface AdminDialogContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  notify: (message: string, tone?: "success" | "error") => void;
}

const AdminDialogContext = createContext<AdminDialogContextValue | null>(null);

export function AdminDialogProvider({ children }: { children: ReactNode }) {
  const [activeConfirm, setActiveConfirm] = useState<ActiveConfirm | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const closeConfirm = useCallback((accepted: boolean) => {
    setActiveConfirm((current) => {
      if (current) {
        current.resolve(accepted);
      }
      return null;
    });
  }, []);

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setActiveConfirm((previous) => {
        if (previous) {
          previous.resolve(false);
        }
        return {
          title: options.title || "Confirm Action",
          message: options.message,
          confirmLabel: options.confirmLabel || "Delete",
          cancelLabel: options.cancelLabel || "Cancel",
          tone: options.tone || "danger",
          resolve,
        };
      });
    });
  }, []);

  const notify = useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  useEffect(() => {
    if (!activeConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeConfirm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeConfirm, closeConfirm]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  return (
    <AdminDialogContext.Provider value={{ confirm, notify }}>
      {children}

      {/* Centered Confirmation Dialog */}
      {activeConfirm ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-title"
          onClick={() => closeConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                    activeConfirm.tone === "danger"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  !
                </div>
                <div>
                  <h3
                    id="admin-confirm-title"
                    className="text-base font-extrabold text-slate-900"
                  >
                    {activeConfirm.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {activeConfirm.message}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                aria-label="Close confirmation dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {activeConfirm.cancelLabel}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => closeConfirm(true)}
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white shadow-xs ${
                  activeConfirm.tone === "danger"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-emerald-700 hover:bg-emerald-800"
                }`}
              >
                {activeConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Centered Toast Notification */}
      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[65] flex justify-center px-4">
          <div
            role="status"
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-xs font-bold shadow-xl ${
              toast.tone === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-900 text-white"
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </AdminDialogContext.Provider>
  );
}

export function useAdminDialog(): AdminDialogContextValue {
  const ctx = useContext(AdminDialogContext);
  if (!ctx) {
    throw new Error("useAdminDialog must be used inside AdminDialogProvider");
  }
  return ctx;
}
