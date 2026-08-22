import React, { useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { CheckCircle2, AlertCircle, Info, RotateCcw, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast, clearToast, undoLastAction } = useFinance();

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      clearToast();
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="bg-canvas-elevated border border-canvas-border rounded-xl shadow-2xl p-4 flex items-center justify-between gap-3 text-sm text-gray-100 backdrop-blur-lg">
        <div className="flex items-center gap-3 min-w-0">
          {toast.type === 'success' && <CheckCircle2 className="text-emerald-400 shrink-0" size={20} />}
          {toast.type === 'error' && <AlertCircle className="text-rose-400 shrink-0" size={20} />}
          {toast.type === 'info' && <Info className="text-indigo-400 shrink-0" size={20} />}
          <p className="font-medium truncate">{toast.message}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {toast.showUndo && (
            <button
              onClick={() => {
                undoLastAction();
                clearToast();
              }}
              className="flex items-center gap-1 px-2.5 py-1 bg-brand hover:bg-brand-dark text-white rounded-lg font-semibold text-xs transition-colors"
            >
              <RotateCcw size={13} />
              Undo
            </button>
          )}
          <button
            onClick={clearToast}
            className="p-1 hover:bg-canvas-surface text-gray-400 hover:text-gray-200 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
