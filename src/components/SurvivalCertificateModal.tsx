import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Award, Download, X } from 'lucide-react';
import {
  MITAOE_CREDIT_LINE,
  SAMPLE_STUDENT,
  getBugversityRank,
} from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import { MitaoeCrest } from './MitaoeCrest';

export function SurvivalCertificateModal() {
  const certRef = useRef<HTMLDivElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const open = usePortalStore((state) => state.certificateModalOpen);
  const closeCertificateModal = usePortalStore((state) => state.closeCertificateModal);
  const studentName = usePortalStore((state) => state.studentName);
  const confusionCount = usePortalStore((state) => state.confusionCount);
  const xpRaw = usePortalStore((state) => state.xpRaw);
  const bugJournalEverOpened = usePortalStore((state) => state.bugJournalEverOpened);
  const easterEggsFound = usePortalStore((state) => state.easterEggsFound);
  const playCue = usePortalStore((state) => state.playCue);
  const addToast = usePortalStore((state) => state.addToast);

  const displayName = studentName.trim() || SAMPLE_STUDENT.defaultGreetingName;
  const displayedXp = bugJournalEverOpened ? 100 : Math.min(99, xpRaw);
  const rank = getBugversityRank(displayedXp);
  const issuedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isExporting) {
        closeCertificateModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isExporting, closeCertificateModal]);

  const handleDownloadCertificate = async () => {
    if (!certRef.current) return;
    playCue('download');
    setIsExporting(true);
    try {
      const dataUrl = await toPng(certRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#0E172E',
      });
      const link = document.createElement('a');
      link.download = `bugversity-survival-certificate-${
        displayName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'scholar'
      }.png`;
      link.href = dataUrl;
      link.click();
      playCue('bell');
      addToast('Survival certificate PNG downloaded.', 'achievement');
    } catch {
      addToast('Certificate export failed. Please try again.', 'info');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cert-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            if (!isExporting) closeCertificateModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="survival-cert-title"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F59E0B]/45 bg-[#101A32] p-5 shadow-2xl shadow-black/60 sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[#FBBF24]">
                <Award className="h-5 w-5" aria-hidden="true" />
                <h2
                  id="survival-cert-title"
                  className="font-display text-lg font-bold text-[#F4F6FB]"
                >
                  BugVersity Survival Certificate
                </h2>
              </div>
              <button
                type="button"
                disabled={isExporting}
                onClick={closeCertificateModal}
                aria-label="Close certificate preview"
                className="rounded p-1.5 text-[#A7B6D4] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Exportable Certificate Card */}
            <div
              ref={certRef}
              className="relative overflow-hidden rounded-2xl border-2 border-[#F59E0B]/55 bg-[#0E172E] p-7 text-center text-[#F4F6FB] sm:p-10"
            >
              {/* Diagonal SAMPLE watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center select-none"
              >
                <span
                  style={{ transform: 'rotate(-20deg)' }}
                  className="font-display text-6xl font-bold tracking-[0.28em] text-[#F59E0B]/12 sm:text-7xl"
                >
                  SAMPLE
                </span>
              </div>

              <div className="relative z-20 space-y-5">
                <div className="flex justify-center">
                  <MitaoeCrest />
                </div>

                <div className="space-y-1">
                  <p className="font-mono text-[11px] font-medium tracking-widest text-[#FBBF24]">
                    MIT ACADEMY OF ENGINEERING, PUNE · ALANDI CAMPUS
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#F4F6FB] sm:text-3xl">
                    Certificate of Mild Survival
                  </h3>
                </div>

                <p className="text-xs text-[#9FB0CF]">This proudly confirms that</p>

                <p className="font-display text-3xl font-bold text-[#FDE68A] sm:text-4xl">
                  {displayName}
                </p>

                <p className="mx-auto max-w-md text-sm leading-relaxed text-[#CBD5E1]">
                  navigated misleading tabs, swapped Pune traffic arrows, and Block C Room 000
                  with rank <span className="font-semibold text-[#FDE68A]">{rank}</span>.
                </p>

                <div className="mx-auto grid max-w-md grid-cols-3 gap-3 rounded-xl border border-[#1E2E54] bg-[#0B1224]/85 p-4 text-center">
                  <div>
                    <p className="text-[11px] text-[#9FB0CF]">Confused clicks</p>
                    <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#FBBF24]">
                      {confusionCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#9FB0CF]">Portal XP</p>
                    <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#FDE68A]">
                      {displayedXp}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#9FB0CF]">Easter eggs</p>
                    <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#F4F6FB]">
                      {easterEggsFound.length}/3
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2E54] pt-4 text-[11px] text-[#9FB0CF]">
                  <span>Issued {issuedDate} · Fictional Sample</span>
                  <span>Signed: Dr. S. Watermark</span>
                </div>

                <p className="text-[10px] text-[#7D91B8]">{MITAOE_CREDIT_LINE}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={isExporting}
                onClick={closeCertificateModal}
                className="min-h-[42px] rounded-lg border border-[#2C4070] bg-[#15213F] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-white cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadCertificate}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#F59E0B] bg-[#F59E0B] px-5 py-2 text-sm font-semibold text-[#0B1224] transition-colors hover:bg-[#FBBF24] disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{isExporting ? 'Saving PNG...' : 'Download Certificate PNG'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
