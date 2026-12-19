import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, BookOpen, FileSearch, Flame, Scale, Search, X } from 'lucide-react';
import {
  REAL_BREADCRUMB_PATHS,
  WHIMSICAL_SEARCH_RESULTS,
  WRONG_BREADCRUMB_PATHS,
  getBugversityRank,
} from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import type { ViewId } from '../types/portal';
import { getDriftLabel, getRealityDriftLevel } from '../utils/registrarBrain';

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

const LOADING_QUIPS: Record<ViewId, string> = {
  home: 'Waking the confident pigeon near Alandi gate...',
  timetable: 'Re-checking which Tuesday this is...',
  notices: 'Sorting five notices backwards for authenticity...',
  hallticket: 'Verifying Block C, Room 000 exists...',
};

function getRagebaitLabel(count: number): { label: string; percent: number } {
  const percent = Math.min(100, count * 9);
  if (count >= 12) return { label: 'Alandi Gate Legend', percent };
  if (count >= 7) return { label: 'Thoroughly Tricked', percent };
  if (count >= 3) return { label: 'Mildly Annoyed', percent };
  return { label: 'Suspiciously Calm', percent };
}

export function PortalUtilities() {
  const currentView = usePortalStore((state) => state.currentView);
  const xpRaw = usePortalStore((state) => state.xpRaw);
  const bugJournalEverOpened = usePortalStore((state) => state.bugJournalEverOpened);
  const ragebaitOpen = usePortalStore((state) => state.ragebaitOpen);
  const confusionCount = usePortalStore((state) => state.confusionCount);
  const fakeClicks = usePortalStore((state) => state.fakeClicks);
  const offsetNavs = usePortalStore((state) => state.offsetNavs);
  const arrowClicks = usePortalStore((state) => state.arrowClicks);
  const dodgeCount = usePortalStore((state) => state.dodgeCount);
  const easterEggsFound = usePortalStore((state) => state.easterEggsFound);
  const openBugJournal = usePortalStore((state) => state.openBugJournal);
  const openCertificateModal = usePortalStore((state) => state.openCertificateModal);
  const toggleRagebaitPanel = usePortalStore((state) => state.toggleRagebaitPanel);
  const triggerEasterEgg = usePortalStore((state) => state.triggerEasterEgg);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const addToast = usePortalStore((state) => state.addToast);
  const addXp = usePortalStore((state) => state.addXp);

  const totalInteractions = usePortalStore((state) => state.totalInteractions);
  const preemptiveMemo = usePortalStore((state) => state.preemptiveMemo);
  const dismissPreemptiveMemo = usePortalStore((state) => state.dismissPreemptiveMemo);
  const toggleRegistrar = usePortalStore((state) => state.toggleRegistrar);
  const auditEverTriggered = usePortalStore((state) => state.auditEverTriggered);
  const openAudit = usePortalStore((state) => state.openAudit);
  const openDiagnostics = usePortalStore((state) => state.openDiagnostics);

  const driftLevel = getRealityDriftLevel(totalInteractions);
  const statusClicksRef = useRef<{ count: number; lastAt: number }>({
    count: 0,
    lastAt: 0,
  });

  const handleStatusClick = () => {
    const now = Date.now();
    if (now - statusClicksRef.current.lastAt < 1200) {
      statusClicksRef.current.count += 1;
    } else {
      statusClicksRef.current.count = 1;
    }
    statusClicksRef.current.lastAt = now;

    if (statusClicksRef.current.count >= 5) {
      statusClicksRef.current.count = 0;
      openDiagnostics();
      return;
    }

    addToast(
      'Status unchanged since boot. Timestamp keeps trying its best.',
      'info',
    );
  };

  // 1. Breadcrumb shows wrong path, then quietly corrects itself after 2 seconds
  const [breadcrumbCorrected, setBreadcrumbCorrected] = useState(false);
  // Subtle humorous non-blocking loading caption on view switches
  const [loadingQuipVisible, setLoadingQuipVisible] = useState(false);

  useEffect(() => {
    setBreadcrumbCorrected(false);
    setLoadingQuipVisible(true);
    const breadcrumbTimer = window.setTimeout(() => {
      setBreadcrumbCorrected(true);
    }, 2000);
    const quipTimer = window.setTimeout(() => {
      setLoadingQuipVisible(false);
    }, 480);
    return () => {
      window.clearTimeout(breadcrumbTimer);
      window.clearTimeout(quipTimer);
    };
  }, [currentView]);

  const activeBreadcrumb = breadcrumbCorrected
    ? REAL_BREADCRUMB_PATHS[currentView]
    : WRONG_BREADCRUMB_PATHS[currentView];

  // 7. System status: All systems confused + live ticking "X seconds ago"
  const [statusSecondsAgo, setStatusSecondsAgo] = useState(3);
  const sessionStartedAt = usePortalStore((state) => state.sessionStartedAt);
  const [mercyElapsed, setMercyElapsed] = useState(0);
  const [mercyHintDismissed, setMercyHintDismissed] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStatusSecondsAgo((prev) => (prev >= 59 ? 3 : prev + 1));
      setMercyElapsed(Math.max(0, Math.floor((Date.now() - sessionStartedAt) / 1000)));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sessionStartedAt]);

  // 2. Site search with emotional wrong results + plain real link to Hall Ticket + Easter egg #2
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  const displayedXp = bugJournalEverOpened ? 100 : Math.min(99, xpRaw);
  const ragebaitMeta = getRagebaitLabel(confusionCount);
  const isSecretQuery = Boolean(
    submittedQuery && /mitaoe|bug_?03|pigeon/i.test(submittedQuery),
  );

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = query.trim() || 'anything';
    setSubmittedQuery(cleaned);
    addXp(5);

    if (/mitaoe|bug_?03|pigeon/i.test(cleaned)) {
      triggerEasterEgg(
        'search_secret',
        'Easter egg found! Secret MITAOE BUG_03 search archive unlocked.',
        true,
      );
      return;
    }

    addToast(`Searched "${cleaned}" — found zero useful things.`, 'info');
  };

  const closeSearch = () => {
    setSubmittedQuery(null);
  };

  useEffect(() => {
    if (!submittedQuery) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSubmittedQuery(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submittedQuery]);

  // Always lead with the requested emotional matches + one playful rotated extra
  const results = submittedQuery
    ? [
        {
          title: 'Best match: Why is this portal like this?',
          location: 'Emotional Archive · Permanent',
          snippet: 'Confidence: 100%. Helpful answers: 0%.',
        },
        {
          title: 'Related: The page you actually wanted',
          location: 'Somewhere behind a plain link',
          snippet: 'Notice 1 holds the honest shortcut on page 3 of 3.',
        },
        WHIMSICAL_SEARCH_RESULTS[submittedQuery.length % WHIMSICAL_SEARCH_RESULTS.length],
      ]
    : [];

  return (
    <div className="mb-8 space-y-4">
      {/* Row 1: Breadcrumb + subtle humorous loader + Site Search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <nav aria-label="Breadcrumb" className="min-h-[24px] text-xs text-[#A7B6D4]">
            <ol className="flex flex-wrap items-center gap-1.5">
              {activeBreadcrumb.map((segment, index) => {
                const isLast = index === activeBreadcrumb.length - 1;
                return (
                  <li key={`${segment}-${index}`} className="flex items-center gap-1.5">
                    {index > 0 && (
                      <span aria-hidden="true" className="text-[#4F6592]">
                        /
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (index === 0) {
                          navigateDirect('home', 'Returned home via breadcrumb.');
                        } else if (!breadcrumbCorrected) {
                          setBreadcrumbCorrected(true);
                          addToast('Breadcrumb corrected itself ahead of schedule.', 'info');
                        } else {
                          addToast(`You are viewing ${segment}.`, 'info');
                        }
                      }}
                      className={`transition-colors cursor-pointer ${
                        isLast
                          ? 'font-medium text-[#FDE68A]'
                          : 'hover:text-[#F4F6FB]'
                      }`}
                    >
                      {segment}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <AnimatePresence>
            {loadingQuipVisible && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="font-mono text-[11px] text-[#2DD4BF]"
              >
                {LOADING_QUIPS[currentView]}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Site Search Form */}
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative flex w-full max-w-sm items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D91B8]"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the portal (results may be emotional)."
              aria-label="Search BugVersity Portal"
              className="w-full rounded-lg border border-[#1E2E54] bg-[#101A32] py-1.5 pl-8 pr-3 text-xs text-[#F4F6FB] placeholder:text-[#6B7FA6] focus:border-[#FBBF24] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-lg border border-[#2C4070] bg-[#15213F] px-3 py-1.5 text-xs font-medium text-[#F4F6FB] transition-colors hover:border-[#F59E0B]/55 hover:text-[#FDE68A] cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Expandable Interactive Ragebait Meter Breakdown Panel */}
      <AnimatePresence initial={false}>
        {ragebaitOpen && (
          <motion.div
            key="ragebait-meter-panel"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="campus-card-amber rounded-xl border border-[#F59E0B]/40 bg-[#101A32] p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                <span className="font-display text-base font-bold text-[#F4F6FB]">
                  Ragebait Meter
                </span>
                <span className="text-xs font-medium text-[#FDE68A]">
                  · {ragebaitMeta.label}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleRagebaitPanel}
                aria-label="Close Ragebait Meter"
                className="rounded p-1 text-[#9FB0CF] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#1E2E54]">
              <motion.div
                animate={{ width: `${Math.max(4, ragebaitMeta.percent)}%` }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-[#F59E0B]"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-5">
              <div className="rounded-lg border border-[#1E2E54] bg-[#0B1224] px-3 py-2">
                <span className="block text-[11px] text-[#9FB0CF]">Fake pills</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#FBBF24]">
                  {fakeClicks}
                </span>
              </div>
              <div className="rounded-lg border border-[#1E2E54] bg-[#0B1224] px-3 py-2">
                <span className="block text-[11px] text-[#9FB0CF]">Offset hops</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#FDE68A]">
                  {offsetNavs}
                </span>
              </div>
              <div className="rounded-lg border border-[#1E2E54] bg-[#0B1224] px-3 py-2">
                <span className="block text-[11px] text-[#9FB0CF]">Swapped arrows</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#F4F6FB]">
                  {arrowClicks}
                </span>
              </div>
              <div className="rounded-lg border border-[#1E2E54] bg-[#0B1224] px-3 py-2">
                <span className="block text-[11px] text-[#9FB0CF]">Button dodges</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#F4F6FB]">
                  {dodgeCount}
                </span>
              </div>
              <div className="col-span-2 rounded-lg border border-[#1E2E54] bg-[#0B1224] px-3 py-2 sm:col-span-1">
                <span className="block text-[11px] text-[#9FB0CF]">Easter eggs</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#FBBF24]">
                  {easterEggsFound.length}/4
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2E54] pt-3 text-xs">
              <span className="text-[#9FB0CF]">
                Every trap survived counts toward your survival badge.
              </span>
              <button
                type="button"
                onClick={openCertificateModal}
                className="inline-flex items-center gap-1.5 font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Survival Certificate</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable Whimsical Wrong Search Results + Plain Real Hall Ticket Link */}
      <AnimatePresence initial={false}>
        {submittedQuery && (
          <motion.div
            key="search-results"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="campus-card rounded-xl border border-[#2C4070] bg-[#101A32] p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#FBBF24]">
                  {isSecretQuery
                    ? `Secret archive unlocked for "${submittedQuery}"`
                    : `Results for "${submittedQuery}" (mostly unhelpful)`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search results"
                className="rounded p-1 text-[#9FB0CF] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isSecretQuery && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F59E0B]/45 bg-[#15213F] px-4 py-3 text-xs">
                <span className="font-medium text-[#FEF3C7]">
                  You found the hidden MITAOE BUG_03 search Easter egg!
                </span>
                <button
                  type="button"
                  onClick={() => {
                    closeSearch();
                    openCertificateModal();
                  }}
                  className="font-medium text-[#FBBF24] underline decoration-[#F59E0B] underline-offset-4 hover:text-white cursor-pointer"
                >
                  Open Survival Certificate
                </button>
              </div>
            )}

            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {results.map((item) => (
                <li key={item.title}>
                  <button
                    type="button"
                    onClick={() =>
                      addToast(`"${item.title}" is archived in ${item.location}.`, 'info')
                    }
                    className="flex h-full w-full flex-col justify-between gap-1.5 rounded-lg border border-[#1E2E54] bg-[#0B1224] p-3 text-left transition-colors hover:border-[#2C4070] cursor-pointer"
                  >
                    <span className="text-xs font-semibold text-[#F4F6FB]">
                      {item.title}
                    </span>
                    <span className="text-[11px] leading-snug text-[#9FB0CF]">
                      {item.snippet}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2E54] pt-3 text-xs">
              <span className="text-[#A7B6D4]">Looking for exams instead?</span>
              <button
                type="button"
                onClick={() => {
                  closeSearch();
                  navigateDirect('hallticket', 'Opened Hall Ticket from search rescue link.');
                }}
                className="font-medium text-[#FDE68A] underline decoration-[#2DD4BF] underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                Skip search and open Hall Ticket →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Row 2: Compact BugVersity XP Bar (pauses at 99%) + Registrar & System Status Widget */}
      <div className="glass-surface flex flex-col gap-3 rounded-2xl px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        {/* XP Bar + Bugversity Rank + Registrar + optional Audit */}
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F4F6FB]">
            <span>{getBugversityRank(displayedXp)}</span>
            <span aria-hidden="true" className="text-[#4F6592]">
              ·
            </span>
            <span className="font-mono tabular-nums text-[#FBBF24]">
              {displayedXp}% XP
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={displayedXp}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="BugVersity XP progress. The last 1% is in the journal."
            title="The last 1% is in the journal."
            className="h-2 w-32 overflow-hidden rounded-full bg-white/10 sm:w-40"
          >
            <div
              style={{ width: `${displayedXp}%` }}
              className="afterhours-gradient h-full rounded-full transition-all duration-300"
            />
          </div>
          {!bugJournalEverOpened && displayedXp >= 99 && (
            <span className="font-mono text-[11px] text-[#2DD4BF]">
              The last 1% is in the journal.
            </span>
          )}
          <button
            type="button"
            onClick={openBugJournal}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FDE68A] underline decoration-[#F59E0B]/80 underline-offset-4 transition-colors hover:text-white cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {bugJournalEverOpened
                ? 'Open Bug Journal'
                : displayedXp >= 99
                  ? 'Open Bug Journal (unlock 100%)'
                  : 'Open Bug Journal'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleRegistrar}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1] underline decoration-[#2C4070] underline-offset-4 transition-colors hover:text-[#FDE68A] hover:decoration-[#F59E0B] cursor-pointer"
          >
            <Scale className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
            <span>The Registrar</span>
          </button>

          {auditEverTriggered && (
            <button
              type="button"
              onClick={openAudit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FCA5A5] underline decoration-[#DC2626]/70 underline-offset-4 transition-colors hover:text-white cursor-pointer"
            >
              <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Audit</span>
            </button>
          )}
        </div>

        {/* System Status Widget: All systems confused + live ticking seconds ago + pigeon attendance (5 quick clicks = Diagnostics Easter egg) */}
        <button
          type="button"
          onClick={handleStatusClick}
          className="flex shrink-0 flex-col items-start gap-0.5 text-left text-[11px] leading-snug text-[#A7B6D4] transition-colors hover:text-[#F4F6FB] lg:items-end lg:text-right cursor-pointer"
        >
          <span>
            <strong className="font-medium text-[#F8F5EE]">
              System status: All systems confused.
            </strong>
            {driftLevel >= 1 ? ` · ${getDriftLabel(driftLevel)}` : ''}
            <span className="ml-2 font-mono tabular-nums text-[#FDE68A]">
              Last updated: {statusSecondsAgo} seconds ago.
            </span>
          </span>
          <span className="text-[10px] text-[#9FB0CF]">
            Attendance: 99.9% — verified by a confident pigeon near the Alandi gate.
          </span>
        </button>
      </div>

      {/* Judge Mercy System: 90s soft hint + 3m direct rescue link */}
      <AnimatePresence initial={false}>
        {((mercyElapsed >= 90 && !mercyHintDismissed) || mercyElapsed >= 180) && (
          <motion.div
            key="judge-mercy-hint"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2DD4BF]/35 bg-[#062629]/75 px-4 py-2.5 text-xs text-[#CCFBF1]"
          >
            <span>
              Stuck? The tabs move clockwise.
              {mercyElapsed >= 180 && (
                <button
                  type="button"
                  onClick={() =>
                    navigateDirect('hallticket', 'Mercy rescue link opened Hall Ticket.')
                  }
                  className="ml-2 font-semibold text-[#FDE68A] underline decoration-[#2DD4BF] underline-offset-4 hover:text-white cursor-pointer"
                >
                  Take me to the Hall Ticket
                </button>
              )}
            </span>
            {mercyElapsed < 180 && (
              <button
                type="button"
                onClick={() => setMercyHintDismissed(true)}
                aria-label="Dismiss hint"
                className="rounded p-0.5 text-[#99F6E4] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pre-emptive Bureaucracy contextual memo bar */}
      <AnimatePresence initial={false}>
        {preemptiveMemo && (
          <motion.div
            key="preemptive-memo"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-start justify-between gap-3 rounded-lg border border-[#F59E0B]/30 bg-[#121D36]/90 px-4 py-2.5 text-xs"
          >
            <p className="text-[#E2E8F0]">
              <span className="mr-2 font-mono font-semibold text-[#FBBF24]">
                Office Memo:
              </span>
              {preemptiveMemo}
            </p>
            <button
              type="button"
              onClick={dismissPreemptiveMemo}
              aria-label="Dismiss office memo"
              className="shrink-0 rounded p-0.5 text-[#9FB0CF] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
