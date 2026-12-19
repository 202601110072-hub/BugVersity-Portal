import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NOTICE_OF_THE_DAY, SAMPLE_STUDENT } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import { ElusiveSpecimen } from './ElusiveSpecimen';

const HERO_IMAGE_URL = '/src/assets/images/twilight_campus_hero_1797661341371.jpg';

export function HomeView() {
  const [imageError, setImageError] = useState(false);
  const [showNoticesConfirm, setShowNoticesConfirm] = useState(false);

  const studentName = usePortalStore((state) => state.studentName);
  const setStudentName = usePortalStore((state) => state.setStudentName);
  const skipHallTicketRevealed = usePortalStore((state) => state.skipHallTicketRevealed);
  const revealSkipHallTicketLink = usePortalStore((state) => state.revealSkipHallTicketLink);
  const triggerFakePill = usePortalStore((state) => state.triggerFakePill);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const openResetModal = usePortalStore((state) => state.openResetModal);

  const displayName = studentName.trim() || SAMPLE_STUDENT.defaultGreetingName;

  const proceedToNotices = () => {
    setShowNoticesConfirm(false);
    navigateDirect('notices', 'Opened Notices via direct link.');
  };

  useEffect(() => {
    if (!showNoticesConfirm) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowNoticesConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showNoticesConfirm]);

  return (
    <motion.section
      key="home-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      {/* Decorative Twilight Campus Silhouette Hero */}
      <div className="campus-card relative overflow-hidden rounded-2xl border border-[#1E2E54] bg-[#0E172E]">
        {!imageError ? (
          <img
            src={HERO_IMAGE_URL}
            alt="Twilight silhouette of the fictional BugVersity campus with warm amber arched windows and clock tower"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-64 w-full object-cover object-center sm:h-80 lg:h-[340px]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-64 w-full bg-[radial-gradient(circle_at_70%_75%,rgba(245,158,11,0.35),transparent_55%),linear-gradient(180deg,#0B1224_0%,#15213F_68%,#2C2014_100%)] sm:h-80 lg:h-[340px]"
          />
        )}

        {/* Measured scrim for WCAG AA contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080E1D]/95 via-[#0B1224]/55 to-[#0B1224]/15"
        />

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-6 sm:p-8 lg:p-10">
          <p className="text-xs font-medium tracking-wide text-[#FDE68A]">
            BugVersity Academic Portal · Sample Edition · All Records Fictional
          </p>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-2">
              <h1 className="font-display text-3xl font-bold leading-tight text-[#F4F6FB] sm:text-5xl">
                Welcome, {displayName}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                Your single-page campus desk. Everything works, though not always in the way
                your muscle memory expects.
              </p>
            </div>

            {/* Shiny Fake Pill ("Apply Now") */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => triggerFakePill('Apply Now')}
                className="shiny-fake-pill inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Content Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Personalization, Inline "Are you sure?", & Skip to Hall Ticket Reveal */}
        <div className="campus-card flex flex-col justify-between gap-7 rounded-2xl border border-[#1E2E54] bg-[#101A32] p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-semibold text-[#F4F6FB]">
                Student desk
              </h2>
              <p className="text-sm text-[#A7B6D4]">
                Enter an optional name to personalize your greeting and SAMPLE hall ticket.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="student-name-input"
                className="block text-sm font-medium text-[#E2E8F0]"
              >
                Display name (optional)
              </label>
              <input
                id="student-name-input"
                type="text"
                value={studentName}
                onChange={(event) => setStudentName(event.target.value)}
                placeholder="e.g. Rohan Kulkarni (fictional)"
                autoComplete="off"
                className="w-full rounded-lg border border-[#2C4070] bg-[#0B1224] px-4 py-3 text-base text-[#F4F6FB] placeholder:text-[#6B7FA6] transition-colors focus:border-[#FBBF24] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]/50"
              />
              <p className="font-mono text-xs tabular-nums text-[#8DA2C8]">
                Roll No: {SAMPLE_STUDENT.rollNumber} · {SAMPLE_STUDENT.semester}
              </p>
            </div>

            {/* 13. Shiny "Skip to Hall Ticket" fake button that reveals a plain real link underneath */}
            <div className="space-y-2.5 rounded-xl border border-[#1E2E54] bg-[#0B1224]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#A7B6D4]">
                  In a hurry for your fictional exam ticket?
                </p>
                <button
                  type="button"
                  onClick={revealSkipHallTicketLink}
                  className="shiny-fake-pill inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-full px-5 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Skip to Hall Ticket
                </button>
              </div>
              <AnimatePresence initial={false}>
                {skipHallTicketRevealed && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="border-t border-[#1E2E54] pt-2.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigateDirect(
                          'hallticket',
                          'Used the revealed real link straight to Hall Ticket.',
                        )
                      }
                      className="font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
                    >
                      Actually open Hall Ticket (plain real link)
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Honest Action Area + 6. Inline "Are you sure?" where both choices continue */}
          <div className="space-y-4 border-t border-[#1E2E54] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setShowNoticesConfirm(true)}
                className="text-base font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-[#FFFFFF] hover:decoration-[#FBBF24] cursor-pointer"
              >
                View notices
              </button>

              <button
                type="button"
                onClick={openResetModal}
                className="text-sm text-[#A7B6D4] underline decoration-[#2C4070] underline-offset-4 transition-colors hover:text-[#F4F6FB] hover:decoration-[#A7B6D4] cursor-pointer"
              >
                Reset portal
              </button>
            </div>

            <AnimatePresence initial={false}>
              {showNoticesConfirm && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F59E0B]/35 bg-[#0E172E] px-4 py-3 text-xs"
                >
                  <span className="font-medium text-[#F4F6FB]">
                    Are you sure you want to open Notices?
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={proceedToNotices}
                      className="rounded-md border border-[#F59E0B] bg-[#F59E0B] px-3 py-1.5 font-semibold text-[#0B1224] transition-colors hover:bg-[#FBBF24] cursor-pointer"
                    >
                      Yes, continue
                    </button>
                    <button
                      type="button"
                      onClick={proceedToNotices}
                      className="rounded-md border border-[#2C4070] bg-[#15213F] px-3 py-1.5 font-medium text-[#FDE68A] transition-colors hover:border-[#F59E0B] cursor-pointer"
                    >
                      No, still open Notices
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Decorative Notice of the Day */}
        <aside className="campus-card-amber flex flex-col justify-between gap-6 rounded-2xl border border-[#F59E0B]/30 bg-[#121D36] p-6 sm:p-8 lg:col-span-5">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#FBBF24]">
              {NOTICE_OF_THE_DAY.label} · Campus Circular
            </p>
            <p className="font-display text-2xl font-bold leading-snug text-[#F4F6FB] sm:text-[1.75rem]">
              {NOTICE_OF_THE_DAY.text}
            </p>
            <p className="text-sm leading-relaxed text-[#A7B6D4]">
              {NOTICE_OF_THE_DAY.footnote}
            </p>
          </div>

          <div className="space-y-3 border-t border-[#1E2E54] pt-5">
            <p className="text-xs text-[#9FB0CF]">
              Need the official exam schedule or hall ticket? Start with plain underlined text links.
            </p>
            <button
              type="button"
              onClick={() => triggerFakePill('Request 0.1% Grace')}
              className="shiny-fake-pill inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold cursor-pointer"
            >
              Request 0.1% Grace
            </button>
          </div>
        </aside>
      </div>

      {/* 10. Optional elusive fifth specimen (keyboard-focusable, never moves while focused) */}
      <ElusiveSpecimen />
    </motion.section>
  );
}
