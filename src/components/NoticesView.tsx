import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SAMPLE_NOTICES } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import type { NoticeItem } from '../types/portal';
import { getRealityDriftLevel } from '../utils/registrarBrain';

const ITEMS_PER_PAGE = 2;

// Reverse order so page 1 shows the last two notices (5, 4) and the final page shows Notice 1.
const REVERSED_NOTICES: readonly NoticeItem[] = [...SAMPLE_NOTICES].reverse();
const TOTAL_PAGES = Math.ceil(REVERSED_NOTICES.length / ITEMS_PER_PAGE);

export function NoticesView() {
  const [showTicketConfirm, setShowTicketConfirm] = useState(false);

  const noticesPage = usePortalStore((state) => state.noticesPage);
  const totalInteractions = usePortalStore((state) => state.totalInteractions);
  const setNoticesPage = usePortalStore((state) => state.setNoticesPage);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const triggerFakePill = usePortalStore((state) => state.triggerFakePill);
  const incrementConfusion = usePortalStore((state) => state.incrementConfusion);
  const collectSpecimen = usePortalStore((state) => state.collectSpecimen);
  const unlockAchievement = usePortalStore((state) => state.unlockAchievement);
  const recordArrowClick = usePortalStore((state) => state.recordArrowClick);
  const playCue = usePortalStore((state) => state.playCue);
  const addToast = usePortalStore((state) => state.addToast);

  const driftLevel = getRealityDriftLevel(totalInteractions);
  const safePage = Math.min(Math.max(noticesPage, 0), TOTAL_PAGES - 1);
  const startIndex = safePage * ITEMS_PER_PAGE;
  const pageItems = REVERSED_NOTICES.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Rule 3: Arrows are swapped — "←" advances, "→" goes back.
  // Both labels place the arrow on the LEFT side to reward careful reading.
  const handleAdvanceLeftArrow = () => {
    playCue('arrow');
    recordArrowClick();
    collectSpecimen('swapped_arrow', true);
    unlockAchievement('compass_rebel', true);

    if (safePage >= TOTAL_PAGES - 1) {
      incrementConfusion(1);
      addToast('Already on the final page — Notice 1 is right below.', 'nav');
      return;
    }
    const next = safePage + 1;
    setNoticesPage(next);
    addToast(`← Advanced to page ${next + 1} of ${TOTAL_PAGES}.`, 'info');
  };

  const handleGoBackRightArrow = () => {
    playCue('arrow');
    recordArrowClick();
    collectSpecimen('swapped_arrow', true);
    unlockAchievement('compass_rebel', true);

    if (safePage <= 0) {
      incrementConfusion(1);
      addToast('Pune traffic called. It wants its sense of direction back — try ← Next page.', 'nav');
      return;
    }
    const prev = safePage - 1;
    setNoticesPage(prev);
    incrementConfusion(1);
    addToast(`→ Went back to page ${prev + 1} of ${TOTAL_PAGES}.`, 'nav');
  };

  const handleNoticeCardClick = (notice: NoticeItem) => {
    if (notice.hasHallTicketLink) {
      return;
    }
    addToast(
      `Notice ${notice.id} is informational (SAMPLE). Keep advancing for Notice 1.`,
      'info',
    );
  };

  const proceedToHallTicket = () => {
    setShowTicketConfirm(false);
    navigateDirect('hallticket', 'Opened Hall Ticket from Notice 1.');
  };

  useEffect(() => {
    if (!showTicketConfirm) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowTicketConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showTicketConfirm]);

  return (
    <motion.section
      key="notices-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-4xl space-y-8"
    >
      {/* Header row */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-xs font-medium text-[#2DD4BF]">
            Campus Circulars · Reverse Archive · SAMPLE
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#F8F5EE] sm:text-4xl">
            Notices
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#CBD5E1]">
            Displayed in reverse fragments of two. Read the arrows carefully before clicking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => triggerFakePill('Download All Notices')}
          className="shiny-fake-pill inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold cursor-pointer"
        >
          Download All Notices
        </button>
      </div>

      {/* Swapped Arrow Glass Pagination Bar + Page Counter */}
      <div className="glass-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleAdvanceLeftArrow}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#FBBF24]/50 bg-[#111C38] px-4 py-2 text-sm font-medium text-[#FDE68A] transition-all hover:-translate-y-0.5 hover:border-[#FBBF24] hover:text-white cursor-pointer"
          >
            <span aria-hidden="true" className="font-mono text-base">
              ←
            </span>
            <span>{driftLevel >= 2 ? 'Next page (westward)' : driftLevel >= 1 ? 'Next page (supposedly)' : 'Next page'}</span>
          </button>

          <button
            type="button"
            onClick={handleGoBackRightArrow}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#0A1024] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-all hover:-translate-y-0.5 hover:border-[#2DD4BF]/55 hover:text-white cursor-pointer"
          >
            <span aria-hidden="true" className="font-mono text-base">
              →
            </span>
            <span>{driftLevel >= 2 ? 'Previous page (eastward)' : driftLevel >= 1 ? 'Previous page (allegedly)' : 'Previous page'}</span>
          </button>
        </div>

        <div
          aria-live="polite"
          className="font-mono text-sm font-semibold tabular-nums text-[#2DD4BF]"
        >
          Page {safePage + 1} of {TOTAL_PAGES}
        </div>
      </div>

      {/* Notice fragment list (2 per page, reverse order) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`notices-page-${safePage}`}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          {pageItems.map((notice) => {
            const isNoticeOne = Boolean(notice.hasHallTicketLink);

            return (
              <article
                key={notice.id}
                onClick={!isNoticeOne ? () => handleNoticeCardClick(notice) : undefined}
                onKeyDown={
                  !isNoticeOne
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          handleNoticeCardClick(notice);
                        }
                      }
                    : undefined
                }
                tabIndex={!isNoticeOne ? 0 : undefined}
                role={!isNoticeOne ? 'button' : undefined}
                className={`ivory-panel rounded-2xl p-6 transition-all duration-150 sm:p-8 ${
                  isNoticeOne
                    ? 'ring-2 ring-[#F59E0B]/70'
                    : 'hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                  <span className="font-mono font-semibold tabular-nums text-[#0F766E]">
                    Notice {notice.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{notice.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#B45309]">SAMPLE</span>
                </div>

                <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-[#101828] sm:text-2xl">
                  {notice.title}
                </h2>

                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#334155] sm:text-base">
                  {notice.summary}
                </p>

                {isNoticeOne && (
                  <div className="mt-6 space-y-3 border-t border-[#D8D1C2] pt-4">
                    <button
                      type="button"
                      onClick={() => setShowTicketConfirm(true)}
                      className="text-base font-semibold text-[#0F766E] underline decoration-[#14B8A6] underline-offset-4 transition-colors hover:text-[#101828] cursor-pointer"
                    >
                      Open Hall Ticket
                    </button>

                    <AnimatePresence initial={false}>
                      {showTicketConfirm && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B45309]/35 bg-[#FEF3C7] px-4 py-3 text-xs text-[#101828]"
                        >
                          <span className="font-semibold">
                            Are you sure? Both buttons take you there anyway.
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={proceedToHallTicket}
                              className="rounded-lg bg-[#101828] px-3 py-1.5 font-semibold text-[#F8F5EE] transition-colors hover:bg-[#1E293B] cursor-pointer"
                            >
                              Yes, open ticket
                            </button>
                            <button
                              type="button"
                              onClick={proceedToHallTicket}
                              className="rounded-lg border border-[#101828]/25 bg-white px-3 py-1.5 font-medium text-[#101828] transition-colors hover:bg-[#F8F5EE] cursor-pointer"
                            >
                              Actually yes too
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </article>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Quiet footer info */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2E54] pt-5 text-xs text-[#8DA2C8]">
        <span>
          Showing {pageItems.length} of {SAMPLE_NOTICES.length} fictional notices (newest page
          first in reverse index).
        </span>
        <button
          type="button"
          onClick={() => navigateDirect('timetable', 'Returned to Timetable.')}
          className="text-xs text-[#A7B6D4] underline decoration-[#2C4070] underline-offset-4 transition-colors hover:text-[#F4F6FB] cursor-pointer"
        >
          Back to Timetable
        </button>
      </div>
    </motion.section>
  );
}
