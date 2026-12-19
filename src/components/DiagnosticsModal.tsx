import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileSearch, Terminal, X } from 'lucide-react';
import { VIEW_LABELS, VIEW_ORDER } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import {
  getAdministrativeResistance,
  getAutoRegistrarPersonality,
  getDriftLabel,
  getRealityDriftLevel,
  type SessionSnapshot,
} from '../utils/registrarBrain';

export function DiagnosticsModal() {
  const diagnosticsOpen = usePortalStore((state) => state.diagnosticsOpen);
  const closeDiagnostics = usePortalStore((state) => state.closeDiagnostics);
  const openAudit = usePortalStore((state) => state.openAudit);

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
  const registrarOverride = usePortalStore((state) => state.registrarOverride);
  const sessionStartedAt = usePortalStore((state) => state.sessionStartedAt);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!diagnosticsOpen) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDiagnostics();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [diagnosticsOpen, closeDiagnostics]);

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

  const resistance = getAdministrativeResistance(snapshot);
  const driftLevel = getRealityDriftLevel(totalInteractions);
  const autoPersonality = getAutoRegistrarPersonality(
    totalInteractions,
    backClicks,
    fakeClicks,
  );
  const effectivePersonality = registrarOverride ?? autoPersonality;

  const statRows: ReadonlyArray<{ label: string; value: string | number }> = [
    { label: 'navigation_attempts', value: navigationAttempts },
    { label: 'back_clicks (forward)', value: backClicks },
    { label: 'fake_pill_clicks', value: fakeClicks },
    { label: 'offset_tab_hops', value: offsetNavs },
    { label: 'swapped_arrow_clicks', value: arrowClicks },
    { label: 'button_dodges', value: dodgeCount },
    { label: 'download_attempts', value: downloadAttempts },
    { label: 'session_elapsed', value: `${elapsedSeconds}s` },
  ];

  return (
    <AnimatePresence>
      {diagnosticsOpen && (
        <motion.div
          key="diagnostics-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeDiagnostics}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="diagnostics-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-2xl space-y-5 rounded-2xl border border-[#10B981]/45 bg-[#070E18] p-6 font-mono text-[#D1FAE5] shadow-2xl shadow-black/75 sm:p-7"
          >
            {/* Terminal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#10B981]/25 pb-4">
              <div className="space-y-1">
                <p className="flex items-center gap-2 text-[11px] text-[#34D399]">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>BUGVERSITY://INTERNAL-DIAGNOSTICS/ROOM-000</span>
                </p>
                <h2
                  id="diagnostics-modal-title"
                  className="font-display text-xl font-bold tracking-tight text-[#ECFDF5] sm:text-2xl"
                >
                  Secret System Diagnostics
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDiagnostics}
                aria-label="Close System Diagnostics"
                className="rounded-lg p-1.5 text-[#6EE7B7] transition-colors hover:bg-[#064E3B]/50 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Primary Counters */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {statRows.map((row) => (
                <div
                  key={row.label}
                  className="rounded-lg border border-[#10B981]/25 bg-[#0A1624] px-3 py-2.5"
                >
                  <span className="block truncate text-[10px] text-[#6EE7B7]">
                    {row.label}
                  </span>
                  <span className="mt-1 block text-base font-semibold tabular-nums text-[#ECFDF5]">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Department Visits + Drift & Resistance */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#10B981]/25 bg-[#0A1624] p-4">
                <p className="mb-2.5 text-[11px] font-semibold text-[#34D399]">
                  DEPARTMENT_VISITS
                </p>
                <ul className="space-y-1.5 text-xs">
                  {VIEW_ORDER.map((viewId) => (
                    <li key={viewId} className="flex items-center justify-between gap-2">
                      <span className="text-[#A7F3D0]">{VIEW_LABELS[viewId]}</span>
                      <span className="font-semibold tabular-nums text-[#ECFDF5]">
                        {departmentVisits[viewId]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#10B981]/25 bg-[#0A1624] p-4">
                <div className="space-y-2 text-xs">
                  <p className="text-[11px] font-semibold text-[#34D399]">
                    RESISTANCE_TELEMETRY
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A7F3D0]">admin_resistance</span>
                    <span className="font-semibold tabular-nums text-[#FDE68A]">
                      {resistance}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A7F3D0]">reality_drift</span>
                    <span className="font-semibold text-[#FDE68A]">
                      L{driftLevel} ({getDriftLabel(driftLevel)})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A7F3D0]">registrar_mood</span>
                    <span className="font-semibold capitalize text-[#ECFDF5]">
                      {effectivePersonality}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#064E3B]">
                  <div
                    style={{ width: `${Math.max(4, resistance)}%` }}
                    className="h-full rounded-full bg-[#34D399] transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Secret Message */}
            <div className="rounded-xl border border-[#F59E0B]/35 bg-[#121D36]/80 px-4 py-3 text-xs leading-relaxed text-[#FDE68A]">
              SECRET_MSG: “Plain underlined links were never an accident. Neither was the
              pigeon near Alandi gate. All session telemetry stays purely in browser memory.”
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#10B981]/25 pt-4 text-xs">
              <button
                type="button"
                onClick={() => {
                  closeDiagnostics();
                  openAudit();
                }}
                className="inline-flex items-center gap-1.5 font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect Audit Report</span>
              </button>

              <button
                type="button"
                onClick={closeDiagnostics}
                className="rounded-lg border border-[#10B981]/50 bg-[#064E3B]/70 px-4 py-1.5 font-semibold text-[#ECFDF5] transition-colors hover:bg-[#047857] cursor-pointer"
              >
                Close Terminal
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
