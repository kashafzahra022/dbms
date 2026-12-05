import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description?: string;
}

interface NotificationToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const styles = {
          success: {
            bg: 'bg-emerald-50 border-emerald-300 text-emerald-900',
            icon: <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />,
          },
          warning: {
            bg: 'bg-amber-50 border-amber-300 text-amber-900',
            icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
          },
          error: {
            bg: 'bg-rose-50 border-rose-300 text-rose-900',
            icon: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
          },
          info: {
            bg: 'bg-sky-50 border-sky-300 text-sky-900',
            icon: <Info className="w-5 h-5 text-sky-600 shrink-0" />,
          },
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md transition-all duration-200 animate-in slide-in-from-right-4 ${styles.bg}`}
          >
            {styles.icon}
            <div className="flex-1 text-sm">
              <p className="font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="text-xs mt-0.5 opacity-85 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
