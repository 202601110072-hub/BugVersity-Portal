import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SAMPLE_NOTICES } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import type { NoticeItem } from '../types/portal';

const ITEMS_PER_PAGE = 2;

// Reverse order so page 1 shows the last two notices (5, 4) and the final page shows Notice 1.
const REVERSED_NOTICES: readonly NoticeItem[] = [...SAMPLE_NOTICES].reverse();
const TOTAL_PAGES = Math.ceil(REVERSED_NOTICES.length / ITEMS_PER_PAGE);

export function NoticesView() {
  const [showTicketConfirm, setShowTicketConfirm] = useState(false);

  const noticesPage = usePortalStore((state) => state.noticesPage);
  const setNoticesPage = usePortalStore((state) => state.setNoticesPage);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const triggerFakePill = usePortalStore((state) => state.triggerFakePill);
  const incrementConfusion = usePortalStore((state) => state.incrementConfusion);
  const collectSpecimen = usePortalStore((state) => state.collectSpecimen);
  const unlockAchievement = usePortalStore((state) => state.unlockAchievement);
  const recordArrowClick = usePortalStore((state) => state.recordArrowClick);
  const playCue = usePortalStore((state) => state.playCue);
  const addToast = usePortalStore((state) => state.addToast);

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
          <p className="text-xs font-medium text-[#FBBF24]">
            Campus Circulars · Reverse Archive · SAMPLE
          </p>
          <h1 className="font-display text-3xl font-bold text-[#F4F6FB] sm:text-4xl">
            Notices
          </h1>
          <p className="max-w-xl text-sm text-[#A7B6D4]">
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

      {/* Swapped Arrow Pagination Bar + Page Counter */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E2E54] bg-[#101A32] px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleAdvanceLeftArrow}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#F59E0B]/45 bg-[#15213F] px-4 py-2 text-sm font-medium text-[#FDE68A] transition-colors hover:border-[#FBBF24] hover:bg-[#1A294D] hover:text-white cursor-pointer"
          >
            <span aria-hidden="true" className="font-mono text-base">
              ←
            </span>
            <span>Next page</span>
          </button>

          <button
            type="button"
            onClick={handleGoBackRightArrow}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#2C4070] bg-[#0E172E] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#F59E0B]/45 hover:bg-[#15213F] hover:text-[#F4F6FB] cursor-pointer"
          >
            <span aria-hidden="true" className="font-mono text-base">
              →
            </span>
            <span>Previous page</span>
          </button>
        </div>

        <div
          aria-live="polite"
          className="font-mono text-sm font-medium tabular-nums text-[#FBBF24]"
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
                className={`rounded-2xl border p-6 transition-colors sm:p-7 ${
                  isNoticeOne
                    ? 'campus-card-amber border-[#F59E0B]/50 bg-[#14203C]'
                    : 'campus-card border-[#1E2E54] bg-[#101A32] hover:border-[#2C4070] hover:bg-[#131F3A] cursor-pointer'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9FB0CF]">
                  <span className="font-mono font-semibold tabular-nums text-[#FBBF24]">
                    Notice {notice.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{notice.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>SAMPLE</span>
                </div>

                <h2 className="mt-2.5 font-display text-xl font-bold text-[#F4F6FB] sm:text-2xl">
                  {notice.title}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  {notice.summary}
                </p>

                {isNoticeOne && (
                  <div className="mt-5 space-y-3 border-t border-[#F59E0B]/25 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowTicketConfirm(true)}
                      className="text-base font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white hover:decoration-[#FBBF24] cursor-pointer"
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
                          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F59E0B]/35 bg-[#0B1224] px-4 py-3 text-xs"
                        >
                          <span className="font-medium text-[#F4F6FB]">
                            Are you sure? Both buttons take you there anyway.
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={proceedToHallTicket}
                              className="rounded-md border border-[#F59E0B] bg-[#F59E0B] px-3 py-1.5 font-semibold text-[#0B1224] transition-colors hover:bg-[#FBBF24] cursor-pointer"
                            >
                              Yes, open ticket
                            </button>
                            <button
                              type="button"
                              onClick={proceedToHallTicket}
                              className="rounded-md border border-[#2C4070] bg-[#15213F] px-3 py-1.5 font-medium text-[#FDE68A] transition-colors hover:border-[#F59E0B] cursor-pointer"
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
