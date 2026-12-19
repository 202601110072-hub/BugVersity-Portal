import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  BUGVERSITY_RANKS,
  SPECIMENS,
  getBugversityRank,
} from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';

export function BugJournalModal() {
  const open = usePortalStore((state) => state.bugJournalOpen);
  const closeBugJournal = usePortalStore((state) => state.closeBugJournal);
  const unlockedAchievements = usePortalStore((state) => state.unlockedAchievements);
  const foundSpecimens = usePortalStore((state) => state.foundSpecimens);
  const easterEggsFound = usePortalStore((state) => state.easterEggsFound);
  const openCertificateModal = usePortalStore((state) => state.openCertificateModal);
  const xpRaw = usePortalStore((state) => state.xpRaw);
  const bugJournalEverOpened = usePortalStore((state) => state.bugJournalEverOpened);
  const displayedXp = bugJournalEverOpened ? 100 : Math.min(99, xpRaw);
  const currentRank = getBugversityRank(displayedXp);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBugJournal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, closeBugJournal]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="bug-journal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeBugJournal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bug-journal-title"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F59E0B]/40 bg-[#101A32] p-6 shadow-2xl shadow-black/60 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1E2E54] pb-4">
              <div>
                <p className="text-xs font-medium text-[#FBBF24]">
                  Current Rank: {currentRank} · {displayedXp}% XP
                </p>
                <h2
                  id="bug-journal-title"
                  className="mt-1 font-display text-2xl font-bold text-[#F4F6FB]"
                >
                  Bug Journal
                </h2>
              </div>
              <button
                type="button"
                onClick={closeBugJournal}
                aria-label="Close Bug Journal"
                className="rounded p-1.5 text-[#A7B6D4] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              {displayedXp >= 100 && (
                <div className="holo-cleared-badge flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs font-bold tracking-wider">
                  <span className="font-display text-sm tracking-wide">
                    BUGVERSITY CLEARED
                  </span>
                  <span className="font-mono text-[11px] font-semibold">
                    100% XP · {currentRank}
                  </span>
                </div>
              )}

              {/* Bugversity Rank Ladder */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {BUGVERSITY_RANKS.map((rank) => {
                  const active = currentRank === rank.label;
                  return (
                    <div
                      key={rank.id}
                      className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                        active
                          ? 'border-[#FBBF24]/60 bg-[#F59E0B]/16 text-[#FDE68A]'
                          : 'border-[#1E2E54] bg-[#0B1224] text-[#9FB0CF]'
                      }`}
                    >
                      <p className="font-semibold text-[#F4F6FB]">{rank.label}</p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums">
                        {rank.minXp}% XP
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Specimens */}
              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold text-[#F4F6FB]">
                  Specimens ({foundSpecimens.length} / {SPECIMENS.length})
                </h3>
                <ul className="space-y-2">
                  {SPECIMENS.map((specimen) => {
                    const caught = foundSpecimens.includes(specimen.id);
                    return (
                      <li
                        key={specimen.id}
                        className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                          caught
                            ? 'border-[#F59E0B]/45 bg-[#15213F]'
                            : 'border-[#1E2E54] bg-[#0B1224]'
                        }`}
                      >
                        <div>
                          <p className="font-medium text-[#F4F6FB]">
                            <span className="mr-2 font-mono text-xs tabular-nums text-[#FBBF24]">
                              {specimen.number}
                            </span>
                            {specimen.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#9FB0CF]">
                            {specimen.hint}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-medium text-[#FDE68A]">
                          {caught ? 'Logged' : 'Unseen'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Achievements */}
              <div className="space-y-3 border-t border-[#1E2E54] pt-5">
                <h3 className="font-display text-lg font-semibold text-[#F4F6FB]">
                  Achievements ({unlockedAchievements.length} / {ACHIEVEMENTS.length})
                </h3>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ACHIEVEMENTS.map((ach) => {
                    const unlocked = unlockedAchievements.includes(ach.id);
                    return (
                      <li
                        key={ach.id}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                          unlocked
                            ? 'border-[#F59E0B]/40 bg-[#15213F]'
                            : 'border-[#1E2E54] bg-[#0B1224]/70 opacity-75'
                        }`}
                      >
                        <Check
                          aria-hidden="true"
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            unlocked ? 'text-[#FBBF24]' : 'text-[#4F6592]'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#F4F6FB]">
                            {ach.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#9FB0CF]">
                            {ach.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2E54] pt-4">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#9FB0CF]">
                <span className="font-mono tabular-nums">
                  Easter eggs: {easterEggsFound.length}/4
                </span>
                <button
                  type="button"
                  onClick={() => {
                    closeBugJournal();
                    openCertificateModal();
                  }}
                  className="font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
                >
                  Open Survival Certificate
                </button>
              </div>
              <button
                type="button"
                onClick={closeBugJournal}
                className="min-h-[42px] rounded-lg border border-[#F59E0B] bg-[#F59E0B] px-5 py-2 text-sm font-semibold text-[#0B1224] transition-colors hover:bg-[#FBBF24] cursor-pointer"
              >
                Close Journal
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
