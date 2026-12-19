import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Award, CheckCircle2, Download, RefreshCw, RotateCcw, X } from 'lucide-react';
import {
  HALL_TICKET_BACK_RULES,
  MITAOE_CREDIT_LINE,
  SAMPLE_EXAMS,
  SAMPLE_STUDENT,
} from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import { MitaoeCrest } from './MitaoeCrest';

const PREP_STAGES = [
  {
    step: 'Stage 1 of 3',
    label: 'Consulting the spinning Registrar coin...',
    percent: 33,
  },
  {
    step: 'Stage 2 of 3',
    label: 'Polishing the diagonal SAMPLE watermark...',
    percent: 67,
  },
  {
    step: 'Stage 3 of 3',
    label: 'Aligning borders by mild guesswork...',
    percent: 96,
  },
] as const;

export function HallTicketView() {
  const ticketFrontRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const dodgeTimerRef = useRef<number | null>(null);

  const [isFlipped, setIsFlipped] = useState(false);
  const [prepOpen, setPrepOpen] = useState(false);
  const [prepStage, setPrepStage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [dodgeActive, setDodgeActive] = useState(false);

  const studentName = usePortalStore((state) => state.studentName);
  const confusionCount = usePortalStore((state) => state.confusionCount);
  const hallTicketDownloaded = usePortalStore((state) => state.hallTicketDownloaded);
  const downloadButtonDodged = usePortalStore((state) => state.downloadButtonDodged);
  const setHallTicketDownloaded = usePortalStore((state) => state.setHallTicketDownloaded);
  const markDownloadButtonDodged = usePortalStore((state) => state.markDownloadButtonDodged);
  const unlockAchievement = usePortalStore((state) => state.unlockAchievement);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const openResetModal = usePortalStore((state) => state.openResetModal);
  const openCertificateModal = usePortalStore((state) => state.openCertificateModal);
  const playCue = usePortalStore((state) => state.playCue);
  const addToast = usePortalStore((state) => state.addToast);

  useEffect(() => {
    return () => {
      if (dodgeTimerRef.current !== null) {
        window.clearTimeout(dodgeTimerRef.current);
      }
    };
  }, []);

  const displayName = studentName.trim() || SAMPLE_STUDENT.defaultGreetingName;
  const clickWord = confusionCount === 1 ? 'click' : 'clicks';

  // 3. Skippable 3-stage fake preparation sequence before confirmation modal
  useEffect(() => {
    if (!prepOpen) return;

    const timer = window.setTimeout(() => {
      if (prepStage < PREP_STAGES.length - 1) {
        setPrepStage((prev) => prev + 1);
      } else {
        setPrepOpen(false);
        setPrepStage(0);
        setModalOpen(true);
      }
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [prepOpen, prepStage]);

  // Escape handling for prep modal & confirmation modal
  useEffect(() => {
    if (!modalOpen && !prepOpen) return;

    if (modalOpen) {
      cancelBtnRef.current?.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDownloading) {
        setPrepOpen(false);
        setPrepStage(0);
        setModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, prepOpen, isDownloading]);

  // 4. Download button dodges once on first MOUSE hover, never on keyboard or touch
  const handleDownloadPointerEnter = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (downloadButtonDodged || hallTicketDownloaded) return;

    setDodgeActive(true);
    markDownloadButtonDodged();
    if (dodgeTimerRef.current !== null) {
      window.clearTimeout(dodgeTimerRef.current);
    }
    dodgeTimerRef.current = window.setTimeout(() => {
      setDodgeActive(false);
      dodgeTimerRef.current = null;
    }, 650);
  };

  const handleStartDownloadFlow = () => {
    playCue('modal');
    setPrepStage(0);
    setPrepOpen(true);
  };

  const handleSkipPrep = () => {
    playCue('modal');
    setPrepOpen(false);
    setPrepStage(0);
    setModalOpen(true);
    addToast('Skipped fake preparation. Smart move.', 'info');
  };

  const handleToggleFlip = () => {
    playCue('arrow');
    setIsFlipped((prev) => !prev);
    unlockAchievement('back_of_card_scholar');
  };

  const handleConfirmDownload = async () => {
    if (!ticketFrontRef.current) {
      addToast('Could not locate hall ticket preview.', 'info');
      return;
    }

    playCue('download');
    setIsDownloading(true);
    try {
      // Ensure the front face finishes its 500ms flip transition before taking the PNG snapshot
      if (isFlipped) {
        setIsFlipped(false);
        await new Promise((resolve) => window.setTimeout(resolve, 560));
      }

      const dataUrl = await toPng(ticketFrontRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#0E172E',
      });

      const link = document.createElement('a');
      link.download = `bugversity-sample-hall-ticket-${
        displayName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'scholar'
      }.png`;
      link.href = dataUrl;
      link.click();

      setModalOpen(false);
      setHallTicketDownloaded(true);
      addToast('Sample hall ticket PNG downloaded.', 'reset');
    } catch {
      addToast('PNG export failed in this browser. Try again.', 'info');
    } finally {
      setIsDownloading(false);
    }
  };

  const currentPrep = PREP_STAGES[prepStage];

  return (
    <motion.section
      key="hallticket-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-4xl space-y-8 pb-8"
    >
      {/* Completion banner when PNG download completes */}
      {hallTicketDownloaded ? (
        <div className="space-y-3 rounded-2xl border border-[#F59E0B]/45 bg-[#15213F] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#FBBF24]">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="text-xs font-medium tracking-wide">
              Download complete · Fictional sample copy
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-[#F4F6FB] sm:text-4xl">
            You reached your hall ticket in{' '}
            <span className="font-mono tabular-nums text-[#FBBF24]">
              {confusionCount}
            </span>{' '}
            confused {clickWord}
          </h1>
          <p className="max-w-2xl text-sm text-[#CBD5E1]">
            Your PNG hall ticket has been saved with a diagonal SAMPLE watermark. Grab your
            survival certificate or reset for another run below.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={openCertificateModal}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#FBBF24]/55 bg-[#101A32] px-4 py-2 text-xs font-semibold text-[#FDE68A] transition-colors hover:border-[#FBBF24] hover:text-white cursor-pointer"
            >
              <Award className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
              <span>Preview Survival Certificate</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#FBBF24]">
            Examination Desk · Fictional Record · SAMPLE
          </p>
          <h1 className="font-display text-3xl font-bold text-[#F4F6FB] sm:text-4xl">
            Hall Ticket
          </h1>
          <p className="max-w-2xl text-sm text-[#A7B6D4]">
            Review your fictional examination details, flip the ticket to check exam rules, or
            save a watermarked PNG copy.
          </p>
        </div>
      )}

      {/* 8. 3D Flip Ticket Container */}
      <div style={{ perspective: '1200px' }}>
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-full"
        >
          {/* FRONT FACE (captured by html-to-image) */}
          <div
            ref={ticketFrontRef}
            style={{ backfaceVisibility: 'hidden' }}
            className={`relative overflow-hidden rounded-2xl border border-[#F59E0B]/40 bg-[#0E172E] p-6 text-[#F4F6FB] sm:p-8 ${
              isFlipped ? 'pointer-events-none' : ''
            }`}
          >
            {/* Diagonal SAMPLE watermark overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden select-none"
            >
              <span
                style={{ transform: 'rotate(-24deg)' }}
                className="font-display text-6xl font-bold tracking-[0.28em] text-[#F59E0B]/16 sm:text-8xl"
              >
                SAMPLE
              </span>
            </div>

            <div className="relative z-20 space-y-6">
              {/* Ticket Header */}
              <div className="flex flex-col gap-3 border-b border-[#1E2E54] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <MitaoeCrest />
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-medium text-[#FBBF24]">
                      MITAOE BUG_03 · EXAMINATION CELL (SAMPLE)
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#F4F6FB]">
                      End-Semester Hall Ticket
                    </h2>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#9FB0CF]">Exam centre</p>
                  <p className="font-mono text-xs font-medium text-[#FDE68A]">
                    {SAMPLE_STUDENT.examCentre}
                  </p>
                </div>
              </div>

              {/* Student Details */}
              <dl className="grid grid-cols-1 gap-4 rounded-xl border border-[#1E2E54] bg-[#0B1224]/85 p-5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[#9FB0CF]">Candidate Name</dt>
                  <dd className="mt-1 text-base font-semibold text-[#F4F6FB]">
                    {displayName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9FB0CF]">Roll Number (SAMPLE)</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#FDE68A]">
                    {SAMPLE_STUDENT.rollNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9FB0CF]">Programme</dt>
                  <dd className="mt-1 text-sm font-medium text-[#CBD5E1]">
                    {SAMPLE_STUDENT.program}
                  </dd>
                </div>
              </dl>

              {/* Exam Schedule Table */}
              <div className="overflow-x-auto rounded-xl border border-[#1E2E54]">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#1E2E54] bg-[#101A32]">
                      <th className="px-4 py-3 font-mono text-xs font-medium text-[#9FB0CF]">
                        Code
                      </th>
                      <th className="px-4 py-3 text-xs font-medium text-[#9FB0CF]">
                        Subject
                      </th>
                      <th className="px-4 py-3 font-mono text-xs font-medium text-[#9FB0CF]">
                        Date
                      </th>
                      <th className="px-4 py-3 font-mono text-xs font-medium text-[#9FB0CF]">
                        Time
                      </th>
                      <th className="px-4 py-3 text-xs font-medium text-[#9FB0CF]">
                        Room
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E2E54]/70 bg-[#0B1224]/70 text-sm">
                    {SAMPLE_EXAMS.map((exam) => (
                      <tr key={exam.code}>
                        <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-[#FBBF24] whitespace-nowrap">
                          {exam.code}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#F4F6FB]">
                          {exam.subject}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#CBD5E1] whitespace-nowrap">
                          {exam.date}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#CBD5E1] whitespace-nowrap">
                          {exam.time}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#A7B6D4] whitespace-nowrap">
                          {exam.room}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-xs text-[#8DA2C8]">
                {MITAOE_CREDIT_LINE} This is a sample hall ticket.
              </p>
            </div>
          </div>

          {/* BACK FACE (Exam instructions & fictional stamp) */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            aria-hidden={!isFlipped}
            className={`absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-2xl border border-[#F59E0B]/40 bg-[#121D36] p-6 text-[#F4F6FB] sm:p-8 ${
              isFlipped ? '' : 'pointer-events-none'
            }`}
          >
            <div className="space-y-5">
              <div className="border-b border-[#1E2E54] pb-4">
                <p className="font-mono text-xs font-medium text-[#FBBF24]">
                  REVERSE SIDE · EXAMINATION RULES (SAMPLE)
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#F4F6FB]">
                  Candidate Instructions
                </h2>
              </div>

              <ol className="space-y-3 text-sm leading-relaxed text-[#CBD5E1]">
                {HALL_TICKET_BACK_RULES.map((rule, index) => (
                  <li key={rule} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#FBBF24]">
                      0{index + 1}.
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#1E2E54] pt-5">
              <div>
                <p className="text-xs text-[#9FB0CF]">Authorized (Fictional) Signatory</p>
                <p className="mt-0.5 font-display text-lg font-bold text-[#FDE68A]">
                  Dr. S. Watermark
                </p>
                <p className="text-xs text-[#A7B6D4]">
                  Controller of Mild Confusion · BugVersity
                </p>
              </div>
              <p className="font-mono text-xs tabular-nums text-[#8DA2C8]">
                Roll: {SAMPLE_STUDENT.rollNumber}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1E2E54] pt-6">
        <div className="flex flex-wrap items-center gap-3">
          {/* 4. Dodge once on first mouse hover; never on keyboard or touch */}
          <motion.button
            type="button"
            animate={{ x: dodgeActive ? 36 : 0, y: dodgeActive ? -10 : 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            onPointerEnter={handleDownloadPointerEnter}
            onClick={handleStartDownloadFlow}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#F59E0B] bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0B1224] transition-colors hover:bg-[#FBBF24] cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{hallTicketDownloaded ? 'Download Again' : 'Download Hall Ticket'}</span>
          </motion.button>

          {/* 8. Readable Flip Ticket button */}
          <button
            type="button"
            onClick={handleToggleFlip}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#F59E0B]/45 bg-[#15213F] px-5 py-2.5 text-sm font-medium text-[#FDE68A] transition-colors hover:border-[#FBBF24] hover:text-white cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{isFlipped ? 'Flip Ticket (Front)' : 'Flip Ticket'}</span>
          </button>

          {/* 9. Opens reset confirmation modal */}
          <button
            type="button"
            onClick={openResetModal}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#2C4070] bg-[#101A32] px-5 py-2.5 text-sm font-medium text-[#F4F6FB] transition-colors hover:border-[#F59E0B]/50 hover:text-[#FDE68A] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Portal</span>
          </button>

          <button
            type="button"
            onClick={openCertificateModal}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#2C4070] bg-[#101A32] px-4 py-2.5 text-sm font-medium text-[#FDE68A] transition-colors hover:border-[#FBBF24]/60 hover:text-white cursor-pointer"
          >
            <Award className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            <span>Certificate</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigateDirect('home', 'Returned straight to Home.')}
          className="text-sm text-[#A7B6D4] underline decoration-[#2C4070] underline-offset-4 transition-colors hover:text-[#F4F6FB] cursor-pointer"
        >
          Return to Home
        </button>
      </div>

      {/* 3. Skippable 3-Stage Fake Preparation Sequence */}
      <AnimatePresence>
        {prepOpen && (
          <motion.div
            key="hallticket-prep-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="hallticket-prep-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md space-y-5 rounded-2xl border border-[#F59E0B]/40 bg-[#101A32] p-6 shadow-2xl shadow-black/60"
            >
              <div className="space-y-1">
                <p className="font-mono text-xs font-medium text-[#FBBF24]">
                  {currentPrep.step} · Completely unnecessary
                </p>
                <h3
                  id="hallticket-prep-title"
                  className="font-display text-xl font-bold text-[#F4F6FB]"
                >
                  Preparing Your Sample Ticket
                </h3>
              </div>

              <p className="text-sm text-[#CBD5E1]">{currentPrep.label}</p>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1E2E54]">
                <motion.div
                  animate={{ width: `${currentPrep.percent}%` }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-[#F59E0B]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSkipPrep}
                  className="text-sm font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
                >
                  Skip preparation
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final Confirmation Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            key="hallticket-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => {
              if (!isDownloading) setModalOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="hallticket-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md space-y-5 rounded-2xl border border-[#F59E0B]/40 bg-[#101A32] p-6 shadow-2xl shadow-black/60"
            >
              <div className="flex items-start justify-between gap-4">
                <h3
                  id="hallticket-modal-title"
                  className="font-display text-xl font-bold text-[#F4F6FB]"
                >
                  Confirm Download
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    if (!isDownloading) setModalOpen(false);
                  }}
                  aria-label="Close confirmation dialog"
                  className="rounded p-1 text-[#A7B6D4] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[#CBD5E1]">
                This is a sample hall ticket. No real student data.
              </p>

              <p className="rounded-lg border border-[#1E2E54] bg-[#0B1224] px-4 py-3 font-mono text-xs tabular-nums text-[#FDE68A]">
                Candidate: {displayName} · Roll: {SAMPLE_STUDENT.rollNumber}
              </p>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  ref={cancelBtnRef}
                  type="button"
                  disabled={isDownloading}
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] rounded-lg border border-[#2C4070] bg-[#15213F] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#A7B6D4] hover:text-white disabled:opacity-60 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={handleConfirmDownload}
                  className="min-h-[42px] rounded-lg border border-[#F59E0B] bg-[#F59E0B] px-5 py-2 text-sm font-semibold text-[#0B1224] transition-colors hover:bg-[#FBBF24] disabled:opacity-60 cursor-pointer"
                >
                  {isDownloading ? 'Generating PNG...' : 'Download'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
