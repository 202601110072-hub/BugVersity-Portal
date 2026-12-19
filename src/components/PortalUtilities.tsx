import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Search, X } from 'lucide-react';
import {
  REAL_BREADCRUMB_PATHS,
  WHIMSICAL_SEARCH_RESULTS,
  WRONG_BREADCRUMB_PATHS,
  getBugversityRank,
} from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function PortalUtilities() {
  const currentView = usePortalStore((state) => state.currentView);
  const xpRaw = usePortalStore((state) => state.xpRaw);
  const bugJournalEverOpened = usePortalStore((state) => state.bugJournalEverOpened);
  const openBugJournal = usePortalStore((state) => state.openBugJournal);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const addToast = usePortalStore((state) => state.addToast);
  const addXp = usePortalStore((state) => state.addXp);

  // 1. Breadcrumb shows wrong path, then quietly corrects itself after 2 seconds
  const [breadcrumbCorrected, setBreadcrumbCorrected] = useState(false);

  useEffect(() => {
    setBreadcrumbCorrected(false);
    const timer = window.setTimeout(() => {
      setBreadcrumbCorrected(true);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [currentView]);

  const activeBreadcrumb = breadcrumbCorrected
    ? REAL_BREADCRUMB_PATHS[currentView]
    : WRONG_BREADCRUMB_PATHS[currentView];

  // 7. System status: All systems confused with live timestamp while content stays identical
  const [statusTime, setStatusTime] = useState(() => formatTimestamp(new Date()));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStatusTime(formatTimestamp(new Date()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // 2. Site search with whimsical wrong results + plain real link to Hall Ticket
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  const displayedXp = bugJournalEverOpened ? 100 : Math.min(99, xpRaw);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = query.trim() || 'anything';
    setSubmittedQuery(cleaned);
    addXp(5);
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

  // Deterministic whimsical slice based on query length
  const results = submittedQuery
    ? [
        WHIMSICAL_SEARCH_RESULTS[submittedQuery.length % WHIMSICAL_SEARCH_RESULTS.length],
        WHIMSICAL_SEARCH_RESULTS[(submittedQuery.length + 2) % WHIMSICAL_SEARCH_RESULTS.length],
        WHIMSICAL_SEARCH_RESULTS[(submittedQuery.length + 4) % WHIMSICAL_SEARCH_RESULTS.length],
      ]
    : [];

  return (
    <div className="mb-8 space-y-4">
      {/* Row 1: Breadcrumb + Site Search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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
              placeholder="Search campus (good luck)..."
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

      {/* Expandable Whimsical Wrong Search Results + Plain Real Hall Ticket Link */}
      <AnimatePresence initial={false}>
        {submittedQuery && (
          <motion.div
            key="search-results"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-xl border border-[#2C4070] bg-[#101A32] p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#FBBF24]">
                  Results for &ldquo;{submittedQuery}&rdquo; (mostly unhelpful)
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
                className="font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                Open Hall Ticket
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Row 2: Compact BugVersity XP Bar (pauses at 99%) + System Status Widget */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#1E2E54] bg-[#0E172E]/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        {/* XP Bar + Bugversity Rank */}
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0]">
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
            aria-label="BugVersity XP progress"
            className="h-2 w-36 overflow-hidden rounded-full bg-[#1E2E54] sm:w-44"
          >
            <div
              style={{ width: `${displayedXp}%` }}
              className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
            />
          </div>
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
        </div>

        {/* System Status: All systems confused + live updating timestamp */}
        <button
          type="button"
          onClick={() =>
            addToast(
              'Status unchanged since boot. Timestamp keeps trying its best.',
              'info',
            )
          }
          className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-left text-xs text-[#A7B6D4] transition-colors hover:text-[#F4F6FB] cursor-pointer"
        >
          <span>System status: All systems confused</span>
          <span aria-hidden="true" className="text-[#4F6592]">
            ·
          </span>
          <span className="font-mono tabular-nums text-[#FDE68A]">
            Updated {statusTime}
          </span>
        </button>
      </div>
    </div>
  );
}
