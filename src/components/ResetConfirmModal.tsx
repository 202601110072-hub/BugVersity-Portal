import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { usePortalStore } from '../store/usePortalStore';

export function ResetConfirmModal() {
  const open = usePortalStore((state) => state.resetModalOpen);
  const closeResetModal = usePortalStore((state) => state.closeResetModal);
  const resetPortal = usePortalStore((state) => state.resetPortal);

  const calmBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    calmBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeResetModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, closeResetModal]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="reset-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeResetModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-2xl border border-[#F59E0B]/40 bg-[#101A32] p-6 shadow-2xl shadow-black/60"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="reset-modal-title"
                className="font-display text-xl font-bold text-[#F4F6FB]"
              >
                Reset the portal and lose your debugging progress?
              </h2>
              <button
                type="button"
                onClick={closeResetModal}
                aria-label="Cancel reset"
                className="rounded p-1 text-[#A7B6D4] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#CBD5E1]">
              Either option returns you to Home, page 1 of Notices, and clears your Confusion
              count, XP, and achievements. Choose your preferred exit style.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                ref={calmBtnRef}
                type="button"
                onClick={() => resetPortal(false)}
                className="min-h-[42px] rounded-xl border border-white/15 bg-[#15213F] px-4 py-2 text-sm font-medium text-[#F4F6FB] transition-colors hover:border-[#2DD4BF]/60 cursor-pointer"
              >
                Reset everything
              </button>
              <button
                type="button"
                onClick={() => resetPortal(true)}
                className="min-h-[42px] rounded-xl border border-[#F59E0B] bg-[#F59E0B] px-5 py-2 text-sm font-semibold text-[#0B1224] transition-colors hover:bg-[#FBBF24] cursor-pointer"
              >
                Reset, but dramatically.
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
