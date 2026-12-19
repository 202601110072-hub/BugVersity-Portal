import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { usePortalStore } from '../store/usePortalStore';
import type { ToastItem } from '../types/portal';

const KIND_ACCENT: Record<ToastItem['kind'], string> = {
  fake: 'border-[#F59E0B]/45 bg-[#16213E]/95 text-[#FEF3C7]',
  nav: 'border-[#60A5FA]/35 bg-[#121D36]/95 text-[#E8F0FF]',
  info: 'border-[#2C4070] bg-[#121D36]/95 text-[#F4F6FB]',
  reset: 'border-[#FBBF24]/45 bg-[#16213E]/95 text-[#FEF3C7]',
  achievement: 'border-[#FBBF24] bg-[#1E2538]/95 text-[#FEF3C7]',
};

export function ToastStack() {
  const toasts = usePortalStore((state) => state.toasts);
  const dismissToast = usePortalStore((state) => state.dismissToast);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-xl shadow-black/40 backdrop-blur-md ${KIND_ACCENT[toast.kind]}`}
          >
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded p-1 text-current/70 transition-colors hover:bg-white/10 hover:text-current focus-visible:outline-2 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
