import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { Toast } from '../types';

interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

export default function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  return (
    <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface ToastItemProps {
  key?: string;
  toast: Toast;
  onClose: () => void;
}

function ToastItem({ toast, onClose }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4500); // Auto-dismiss after 4.5 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  const config = {
    success: {
      bg: 'bg-brand-cyan border-slate-950 text-slate-950 shadow-[4px_4px_0px_#FF3AF2]',
      iconText: 'text-slate-950',
      icon: CheckCircle,
    },
    error: {
      bg: 'bg-brand-orange border-slate-950 text-slate-950 shadow-[4px_4px_0px_#FFE600]',
      iconText: 'text-slate-950',
      icon: AlertCircle,
    },
    warning: {
      bg: 'bg-brand-yellow border-slate-950 text-slate-950 shadow-[4px_4px_0px_#7B2FFF]',
      iconText: 'text-slate-950',
      icon: AlertTriangle,
    },
    info: {
      bg: 'bg-brand-purple border-slate-950 text-white shadow-[4px_4px_0px_#00F5D4]',
      iconText: 'text-white',
      icon: Info,
    },
  };

  const current = config[toast.type] || config.info;
  const Icon = current.icon;

  return (
    <motion.div
      id={`toast-${toast.id}`}
      layout
      initial={{ opacity: 0, y: -30, scale: 0.8, rotate: -2 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 2 }}
      exit={{ opacity: 0, scale: 0.8, x: 150, rotate: 0 }}
      transition={{ type: 'spring', damping: 15, stiffness: 180 }}
      className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border-4 font-black uppercase tracking-wide text-xs ${current.bg}`}
    >
      <Icon className={`h-5 w-5 shrink-0 stroke-[3px] ${current.iconText}`} />
      <div className="flex-1 leading-normal">
        {toast.message}
      </div>
      <button
        id={`toast-close-${toast.id}`}
        onClick={onClose}
        className="shrink-0 rounded-lg p-0.5 opacity-80 hover:opacity-100 transition-opacity focus:outline-none cursor-pointer"
      >
        <X className="h-4.5 w-4.5 stroke-[3px]" />
      </button>
    </motion.div>
  );
}
