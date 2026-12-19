import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { NOTICE_OF_THE_DAY, SAMPLE_STUDENT } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import { getRealityDriftLevel } from '../utils/registrarBrain';
import { CampusDiorama } from './CampusDiorama';
import { ElusiveSpecimen } from './ElusiveSpecimen';
import { MitaoeCrest } from './MitaoeCrest';

export function HomeView() {
  const deskRef = useRef<HTMLDivElement | null>(null);
  const [showNoticesConfirm, setShowNoticesConfirm] = useState(false);

  const studentName = usePortalStore((state) => state.studentName);
  const totalInteractions = usePortalStore((state) => state.totalInteractions);
  const setStudentName = usePortalStore((state) => state.setStudentName);
  const skipHallTicketRevealed = usePortalStore((state) => state.skipHallTicketRevealed);
  const revealSkipHallTicketLink = usePortalStore((state) => state.revealSkipHallTicketLink);
  const triggerFakePill = usePortalStore((state) => state.triggerFakePill);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const openResetModal = usePortalStore((state) => state.openResetModal);

  const displayName = studentName.trim() || SAMPLE_STUDENT.defaultGreetingName;
  const driftLevel = getRealityDriftLevel(totalInteractions);

  const handleEnterTrials = () => {
    deskRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-12"
    >
      {/* CINEMATIC HERO: Editorial Headline + Floating Low-Poly Isometric Campus Diorama */}
      <div className="glass-surface relative overflow-hidden rounded-3xl px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
        {/* Soft corner lighting wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_18%_22%,rgba(245,158,11,0.12),transparent_65%),radial-gradient(ellipse_55%_60%_at_86%_72%,rgba(20,184,166,0.14),transparent_68%)]"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <div className="space-y-6 lg:col-span-6">
            <div className="flex items-center gap-3.5">
              <MitaoeCrest size="lg" />
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-[#FDE68A]">
                  {driftLevel >= 3
                    ? 'BugVersity Academic Labyrinth'
                    : driftLevel >= 2
                      ? 'Dept. of Shifting Corridors'
                      : 'MITAOE BugVersity Portal'}
                </p>
                <p className="text-[#A7B6D4]">
                  Campus Debug Trials · Sample Edition · All Records Fictional
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-[#F8F5EE] sm:text-5xl lg:text-[3.6rem]">
                Welcome to{' '}
                <span className="afterhours-gradient-text">MITAOE After Hours.</span>
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-[#CBD5E1] sm:text-[1.05rem]">
                Welcome, <strong className="font-semibold text-[#FEF3C7]">{displayName}</strong>.
                Navigate the Campus Debug Trials — offset tabs, glowing decoys, and honest
                underlined links tucked inside a quiet midnight campus.
              </p>
            </div>

            {/* Primary CTA + Plain Real Hall Ticket Link */}
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                type="button"
                onClick={handleEnterTrials}
                className="afterhours-gradient inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl px-6 py-3 text-sm font-bold text-[#070B18] shadow-[0_12px_30px_-8px_rgba(245,158,11,0.52)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                Enter the Debug Trials
              </button>

              <button
                type="button"
                onClick={() =>
                  navigateDirect(
                    'hallticket',
                    'Opened Hall Ticket via plain real hero link.',
                  )
                }
                className="whitespace-nowrap text-sm font-medium text-[#FDE68A] underline decoration-[#2DD4BF] decoration-1 underline-offset-4 transition-colors hover:text-white hover:decoration-[#FBBF24] cursor-pointer"
              >
                Open Hall Ticket
              </button>
            </div>

            {/* Quiet key facts */}
            <p className="pt-2 font-mono text-xs tabular-nums text-[#8EA2C8]">
              4 views · 5 specimens · Roll {SAMPLE_STUDENT.rollNumber}
            </p>
          </div>

          {/* Right Diorama Centrepiece */}
          <div className="lg:col-span-6">
            <CampusDiorama driftLevel={driftLevel} />
          </div>
        </div>

        {/* Subtle Scroll / Motion Cue */}
        <div className="relative z-10 mt-6 flex items-center justify-center border-t border-white/8 pt-4 lg:mt-8">
          <button
            type="button"
            onClick={handleEnterTrials}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#9FB0CF] transition-colors hover:text-[#FDE68A] cursor-pointer"
          >
            <span>Explore Student Desk &amp; Trials</span>
            <ArrowDown className="scroll-cue-bob h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Content Split: Crisp Ivory Student Desk Panel + Atmospheric Notice of the Day */}
      <div
        ref={deskRef}
        className="grid scroll-mt-24 grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch"
      >
        {/* Left: Crisp Ivory Content Panel for Effortless Readability */}
        <div className="ivory-panel flex flex-col justify-between gap-7 rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D8D1C2] pb-4">
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-medium text-[#0F766E]">
                  Student Workspace · Fictional Record
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#101828]">
                  Student Desk
                </h2>
              </div>

              <button
                type="button"
                onClick={() => triggerFakePill('Scholarship Open')}
                className="shiny-fake-pill inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                Scholarship Open
              </button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="student-name-input"
                className="block text-sm font-semibold text-[#101828]"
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
                className="w-full rounded-xl border border-[#C9C1B0] bg-white px-4 py-3 text-base text-[#101828] placeholder:text-[#64748B] transition-colors focus:border-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6]/40"
              />
              <p className="font-mono text-xs tabular-nums text-[#475569]">
                Roll No: {SAMPLE_STUDENT.rollNumber} · {SAMPLE_STUDENT.semester}
              </p>
            </div>

            {/* Shiny "Skip to Hall Ticket" fake button that reveals a plain real link underneath */}
            <div className="space-y-3 rounded-xl border border-[#D8D1C2] bg-[#EFEAE0] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#334155]">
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
                    className="space-y-1 border-t border-[#D8D1C2] pt-2.5 text-xs"
                  >
                    <p className="text-[#475569]">
                      Skipping is a state of mind. Try a plain link below.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        navigateDirect(
                          'hallticket',
                          'Used the revealed real link straight to Hall Ticket.',
                        )
                      }
                      className="font-semibold text-[#0F766E] underline decoration-[#0F766E] underline-offset-4 transition-colors hover:text-[#101828] cursor-pointer"
                    >
                      Open Hall Ticket
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Honest Action Area + Inline "Are you sure?" where both choices continue */}
          <div className="space-y-4 border-t border-[#D8D1C2] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setShowNoticesConfirm(true)}
                className="text-base font-semibold text-[#0F766E] underline decoration-[#14B8A6] underline-offset-4 transition-colors hover:text-[#101828] cursor-pointer"
              >
                View notices
              </button>

              <button
                type="button"
                onClick={openResetModal}
                className="text-sm font-medium text-[#475569] underline decoration-[#94A3B8] underline-offset-4 transition-colors hover:text-[#101828] cursor-pointer"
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
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B45309]/35 bg-[#FEF3C7] px-4 py-3 text-xs text-[#101828]"
                >
                  <span className="font-semibold">
                    Leaving this page. Are you sure?
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={proceedToNotices}
                      className="rounded-lg bg-[#101828] px-3 py-1.5 font-semibold text-[#F8F5EE] transition-colors hover:bg-[#1E293B] cursor-pointer"
                    >
                      Yes, continue
                    </button>
                    <button
                      type="button"
                      onClick={proceedToNotices}
                      className="rounded-lg border border-[#101828]/25 bg-white px-3 py-1.5 font-medium text-[#101828] transition-colors hover:bg-[#F8F5EE] cursor-pointer"
                    >
                      No, continue anyway.
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Deep Indigo Glass Notice of the Day */}
        <aside className="glass-surface campus-card-amber flex flex-col justify-between gap-6 rounded-2xl p-6 sm:p-8 lg:col-span-5">
          <div className="space-y-4">
            <p className="font-mono text-xs font-medium text-[#2DD4BF]">
              {NOTICE_OF_THE_DAY.label} · Campus Circular
            </p>
            <p className="font-display text-2xl font-bold leading-snug tracking-tight text-[#F8F5EE] sm:text-[1.85rem]">
              {NOTICE_OF_THE_DAY.text}
            </p>
            <p className="text-sm leading-relaxed text-[#CBD5E1]">
              {NOTICE_OF_THE_DAY.footnote}
            </p>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <p className="text-xs text-[#A7B6D4]">
              Need the official exam schedule or hall ticket? Follow plain underlined text links.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => triggerFakePill('Fast-Track Pass')}
                className="shiny-fake-pill inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Fast-Track Pass
              </button>
              <button
                type="button"
                onClick={() => triggerFakePill('Apply for Hostel')}
                className="shiny-fake-pill inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Apply for Hostel
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Optional elusive fifth specimen (keyboard-focusable, never moves while focused) */}
      <ElusiveSpecimen />
    </motion.section>
  );
}
