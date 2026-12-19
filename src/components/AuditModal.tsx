import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SAMPLE_STUDENT, VIEW_LABELS } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import {
  getAdministrativeResistance,
  getAuditVerdict,
  getMostVisitedView,
  type SessionSnapshot,
} from '../utils/registrarBrain';

export function AuditModal() {
  const auditOpen = usePortalStore((state) => state.auditOpen);
  const closeAudit = usePortalStore((state) => state.closeAudit);

  const studentName = usePortalStore((state) => state.studentName);
  const currentView = usePortalStore((state) => state.currentView);
  const navigationAttempts = usePortalStore((state) => state.navigationAttempts);
  const backClicks = usePortalStore((state) => state.backClicks);
  const fakeClicks = usePortalStore((state) => state.fakeClicks);
  const offsetNavs = usePortalStore((state) => state.offsetNavs);
  const arrowClicks = usePortalStore((state) => state.arrowClicks);
  const dodgeCount = usePortalStore((state) => state.dodgeCount);
  const downloadAttempts = usePortalStore((state) => state.downloadAttempts);
  const confusionCount = usePortalStore((state) => state.confusionCount);
  const totalInteractions = usePortalStore((state) => state.totalInteractions);
  const departmentVisits = usePortalStore((state) => state.departmentVisits);
  const sessionStartedAt = usePortalStore((state) => state.sessionStartedAt);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!auditOpen) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAudit();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [auditOpen, closeAudit]);

  const elapsedSeconds = Math.max(0, Math.floor((now - sessionStartedAt) / 1000));
  const snapshot: SessionSnapshot = {
    currentView,
    navigationAttempts,
    backClicks,
    fakeClicks,
    offsetNavs,
    arrowClicks,
    dodgeCount,
    downloadAttempts,
    confusionCount,
    totalInteractions,
    departmentVisits,
    elapsedSeconds,
  };

  const displayName = studentName.trim() || SAMPLE_STUDENT.defaultGreetingName;
  const mostVisited = VIEW_LABELS[getMostVisitedView(departmentVisits)];
  const verdict = getAuditVerdict(snapshot);
  const resistance = getAdministrativeResistance(snapshot);
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const durationLabel = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  const caseId = `BUG03-${String(totalInteractions).padStart(2, '0')}-${String(
    fakeClicks + backClicks,
  ).padStart(2, '0')}`;

  return (
    <AnimatePresence>
      {auditOpen && (
        <motion.div
          key="audit-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeAudit}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm"
        >
          {/* Visually distinct institutional parchment & crimson dossier */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="audit-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 12, rotate: -0.6 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border-2 border-[#9F2D2D]/70 bg-[#F5EFE0] p-6 text-[#181E2E] shadow-2xl shadow-black/70 sm:p-8"
          >
            {/* Diagonal subtle archival watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 top-6 select-none border-2 border-[#9F2D2D] px-6 py-1 font-mono text-xs font-bold tracking-[0.22em] text-[#9F2D2D] rotate-12"
            >
              OFFICIAL AUDIT
            </div>

            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#181E2E]/20 pb-4 pr-20">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-[#9F2D2D]">
                    BUGVERSITY BUREAU OF MILD SCRUTINY · CASE {caseId}
                  </p>
                  <h2
                    id="audit-modal-title"
                    className="font-display text-2xl font-bold text-[#181E2E] sm:text-3xl"
                  >
                    Institutional Audit Report
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeAudit}
                  aria-label="Close Audit Report"
                  className="absolute right-4 top-4 rounded-lg p-1.5 text-[#4A5568] transition-colors hover:bg-[#181E2E]/10 hover:text-[#181E2E] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[#2D3748]">
                Activity threshold reached. This fictional compliance dossier summarizes
                your current browser session only — no external data is stored or sent.
              </p>

              {/* Subject Summary */}
              <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#181E2E]/15 bg-[#EDE4CF] p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#5A657A]">
                    Candidate
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-[#181E2E]">{displayName}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#5A657A]">
                    Time Observed
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#181E2E]">
                    {durationLabel}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#5A657A]">
                    Most Visited View
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold text-[#9F2D2D]">{mostVisited}</dd>
                </div>
              </dl>

              {/* Audit Metrics */}
              <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                <div className="rounded-lg border border-[#181E2E]/15 bg-white/60 px-3 py-2">
                  <span className="block text-[10px] text-[#5A657A]">Back clicks</span>
                  <span className="font-mono text-base font-bold tabular-nums text-[#181E2E]">
                    {backClicks}
                  </span>
                </div>
                <div className="rounded-lg border border-[#181E2E]/15 bg-white/60 px-3 py-2">
                  <span className="block text-[10px] text-[#5A657A]">Fake pills</span>
                  <span className="font-mono text-base font-bold tabular-nums text-[#181E2E]">
                    {fakeClicks}
                  </span>
                </div>
                <div className="rounded-lg border border-[#181E2E]/15 bg-white/60 px-3 py-2">
                  <span className="block text-[10px] text-[#5A657A]">Download tries</span>
                  <span className="font-mono text-base font-bold tabular-nums text-[#181E2E]">
                    {downloadAttempts}
                  </span>
                </div>
                <div className="rounded-lg border border-[#181E2E]/15 bg-white/60 px-3 py-2">
                  <span className="block text-[10px] text-[#5A657A]">Resistance</span>
                  <span className="font-mono text-base font-bold tabular-nums text-[#9F2D2D]">
                    {resistance}%
                  </span>
                </div>
              </div>

              {/* Official Verdict */}
              <div className="rounded-xl border-l-4 border-[#9F2D2D] bg-[#EDE4CF]/80 px-4 py-3">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9F2D2D]">
                  Preliminary Verdict (SAMPLE)
                </p>
                <p className="mt-0.5 font-display text-lg font-bold text-[#181E2E]">
                  {verdict}
                </p>
              </div>

              {/* Dismiss Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#181E2E]/15 pt-4">
                <span className="font-mono text-[11px] text-[#5A657A]">
                  Filed under Form BUG-03 (imaginary).
                </span>
                <button
                  type="button"
                  onClick={closeAudit}
                  className="min-h-[42px] rounded-lg bg-[#9F2D2D] px-5 py-2 text-sm font-semibold text-[#FDFBF7] transition-colors hover:bg-[#822222] cursor-pointer"
                >
                  Acknowledge &amp; Dismiss Audit
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
