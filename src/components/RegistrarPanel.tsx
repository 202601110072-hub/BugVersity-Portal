import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileSearch, Scale, ShieldAlert, X } from 'lucide-react';
import { usePortalStore } from '../store/usePortalStore';
import type { RegistrarPersonality } from '../types/portal';
import {
  getAdministrativeResistance,
  getAutoRegistrarPersonality,
  getDriftLabel,
  getRealityDriftLevel,
  getRegistrarStatements,
  type SessionSnapshot,
} from '../utils/registrarBrain';

const PERSONALITY_OPTIONS: ReadonlyArray<{
  value: RegistrarPersonality | 'auto';
  label: string;
}> = [
  { value: 'auto', label: 'Auto' },
  { value: 'formal', label: 'Formal' },
  { value: 'suspicious', label: 'Suspicious' },
  { value: 'hostile', label: 'Hostile' },
];

const PERSONALITY_BADGE_STYLE: Record<RegistrarPersonality, string> = {
  formal: 'border-[#2C4070] bg-[#15213F] text-[#CBD5E1]',
  suspicious: 'border-[#F59E0B]/55 bg-[#F59E0B]/14 text-[#FDE68A]',
  hostile: 'border-[#DC2626]/60 bg-[#991B1B]/25 text-[#FCA5A5]',
};

export function RegistrarPanel() {
  const registrarOpen = usePortalStore((state) => state.registrarOpen);
  const registrarOverride = usePortalStore((state) => state.registrarOverride);
  const toggleRegistrar = usePortalStore((state) => state.toggleRegistrar);
  const setRegistrarOverride = usePortalStore((state) => state.setRegistrarOverride);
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
  const sessionStartedAt = usePortalStore((state) => state.sessionStartedAt);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!registrarOpen) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') toggleRegistrar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [registrarOpen, toggleRegistrar]);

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

  const autoPersonality = getAutoRegistrarPersonality(
    totalInteractions,
    backClicks,
    fakeClicks,
  );
  const activePersonality: RegistrarPersonality = registrarOverride ?? autoPersonality;
  const statements = getRegistrarStatements(activePersonality, snapshot);
  const resistance = getAdministrativeResistance(snapshot);
  const driftLevel = getRealityDriftLevel(totalInteractions);

  return (
    <AnimatePresence>
      {registrarOpen && (
        <motion.div
          key="registrar-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={toggleRegistrar}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="registrar-panel-title"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl space-y-5 rounded-2xl border border-[#F59E0B]/40 bg-[#101A32] p-6 text-[#F4F6FB] shadow-2xl shadow-black/60 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#1E2E54] pb-4">
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#FBBF24]">
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>OFFICE OF CEREMONIAL PROCEDURE · DETERMINISTIC</span>
                </p>
                <h2
                  id="registrar-panel-title"
                  className="font-display text-2xl font-bold text-[#F4F6FB]"
                >
                  The Registrar
                </h2>
              </div>
              <button
                type="button"
                onClick={toggleRegistrar}
                aria-label="Close The Registrar panel"
                className="rounded-lg p-1.5 text-[#9FB0CF] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Personality Switcher */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#9FB0CF]">
                  Active temperament:{' '}
                  <span
                    className={`ml-1 inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-medium capitalize ${PERSONALITY_BADGE_STYLE[activePersonality]}`}
                  >
                    {activePersonality}
                    {registrarOverride === null ? ' (auto)' : ''}
                  </span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[#8DA2C8]">
                  Resistance {resistance}%
                </span>
              </div>

              <div
                role="group"
                aria-label="Registrar personality mode"
                className="grid grid-cols-4 gap-1.5 rounded-xl border border-[#1E2E54] bg-[#0B1224] p-1"
              >
                {PERSONALITY_OPTIONS.map((option) => {
                  const selected =
                    option.value === 'auto'
                      ? registrarOverride === null
                      : registrarOverride === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        setRegistrarOverride(option.value === 'auto' ? null : option.value)
                      }
                      aria-pressed={selected}
                      className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#F59E0B] text-[#0B1224] font-semibold'
                          : 'text-[#A7B6D4] hover:bg-[#15213F] hover:text-[#F4F6FB]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Deterministic Statement */}
            <div className="space-y-3 rounded-xl border border-[#1E2E54] bg-[#0B1224]/85 p-4 sm:p-5">
              <p className="font-display text-lg font-semibold leading-snug text-[#FEF3C7]">
                “{statements.greeting}”
              </p>
              <ul className="space-y-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                {statements.observations.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-1 text-[#FBBF24]">
                      •
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-[#1E2E54] pt-3 text-xs italic text-[#A7B6D4]">
                Directive: {statements.directive}
              </p>
            </div>

            {/* Reality Drift status + actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2E54] pt-4 text-xs">
              <div className="flex items-center gap-2 text-[#9FB0CF]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                <span>
                  Corridor state:{' '}
                  <strong className="font-medium text-[#FDE68A]">
                    {getDriftLabel(driftLevel)}
                  </strong>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    toggleRegistrar();
                    openAudit();
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
                >
                  <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Audit Report</span>
                </button>
                <button
                  type="button"
                  onClick={toggleRegistrar}
                  className="rounded-lg border border-[#2C4070] bg-[#15213F] px-3.5 py-1.5 font-medium text-[#F4F6FB] transition-colors hover:border-[#F59E0B]/55 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
