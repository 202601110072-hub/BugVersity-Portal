import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Compass, Home, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { VIEW_LABELS, VIEW_ORDER, getOffsetTarget } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import { getDriftLabel, getRealityDriftLevel } from '../utils/registrarBrain';
import { AuditModal } from './AuditModal';
import { BugJournalModal } from './BugJournalModal';
import { ConfettiBurst } from './ConfettiBurst';
import { DiagnosticsModal } from './DiagnosticsModal';
import { HelpDeskWidget } from './HelpDeskWidget';
import { MitaoeCrest } from './MitaoeCrest';
import { PortalUtilities } from './PortalUtilities';
import { RegistrarPanel } from './RegistrarPanel';
import { ResetConfirmModal } from './ResetConfirmModal';
import { RoamingBug } from './RoamingBug';
import { SurvivalCertificateModal } from './SurvivalCertificateModal';
import { ToastStack } from './ToastStack';

const DRIFT_GLOW_CLASSES: Record<0 | 1 | 2 | 3, string> = {
  0: 'bg-[radial-gradient(ellipse_78%_48%_at_50%_-6%,rgba(245,158,11,0.16),transparent_64%),radial-gradient(ellipse_50%_40%_at_86%_88%,rgba(20,184,166,0.11),transparent_72%)]',
  1: 'bg-[radial-gradient(ellipse_78%_50%_at_46%_-6%,rgba(234,138,12,0.20),transparent_65%),radial-gradient(ellipse_52%_40%_at_84%_88%,rgba(20,184,166,0.12),transparent_72%)]',
  2: 'bg-[radial-gradient(ellipse_82%_52%_at_52%_-8%,rgba(194,65,12,0.22),transparent_66%),radial-gradient(ellipse_56%_42%_at_18%_86%,rgba(45,212,191,0.12),transparent_72%)]',
  3: 'bg-[radial-gradient(ellipse_86%_54%_at_50%_-10%,rgba(185,28,28,0.22),transparent_68%),radial-gradient(ellipse_56%_44%_at_82%_85%,rgba(245,158,11,0.16),transparent_72%)]',
};

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const crestClicksRef = useRef<{ count: number; lastAt: number }>({
    count: 0,
    lastAt: 0,
  });
  const secretBufferRef = useRef('');

  const currentView = usePortalStore((state) => state.currentView);
  const previousView = usePortalStore((state) => state.previousView);
  const confusionCount = usePortalStore((state) => state.confusionCount);
  const totalInteractions = usePortalStore((state) => state.totalInteractions);
  const ragebaitOpen = usePortalStore((state) => state.ragebaitOpen);
  const soundEnabled = usePortalStore((state) => state.soundEnabled);
  const toggleSound = usePortalStore((state) => state.toggleSound);
  const toggleRagebaitPanel = usePortalStore((state) => state.toggleRagebaitPanel);
  const triggerEasterEgg = usePortalStore((state) => state.triggerEasterEgg);
  const navigateByOffsetTab = usePortalStore((state) => state.navigateByOffsetTab);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const floatingBack = usePortalStore((state) => state.floatingBack);
  const floatingHome = usePortalStore((state) => state.floatingHome);
  const openDiagnostics = usePortalStore((state) => state.openDiagnostics);

  const driftLevel = getRealityDriftLevel(totalInteractions);

  // Secret System Diagnostics keyboard sequence ("BUG3" outside input fields)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.length !== 1) return;

      const next = `${secretBufferRef.current}${event.key.toUpperCase()}`.slice(-4);
      secretBufferRef.current = next;
      if (next === 'BUG3') {
        secretBufferRef.current = '';
        openDiagnostics();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openDiagnostics]);

  const handleTabClick = (tabId: typeof VIEW_ORDER[number]) => {
    navigateByOffsetTab(tabId);
    setMobileMenuOpen(false);
  };

  // Easter Egg #1: triple-clicking the metallic typographic crest
  const handleCrestWordmarkClick = () => {
    const now = Date.now();
    if (now - crestClicksRef.current.lastAt < 900) {
      crestClicksRef.current.count += 1;
    } else {
      crestClicksRef.current.count = 1;
    }
    crestClicksRef.current.lastAt = now;

    if (crestClicksRef.current.count >= 3) {
      crestClicksRef.current.count = 0;
      triggerEasterEgg(
        'crest_pigeon',
        'Easter egg found! Secret pigeon perch near the Alandi gate salutes you.',
        true,
      );
      return;
    }

    navigateDirect('home', 'Returned home via wordmark.');
  };

  const formatTabCaption = (tabId: typeof VIEW_ORDER[number]) => {
    const dest = getOffsetTarget(tabId);
    return `Leaving: ${VIEW_LABELS[tabId]} → ${VIEW_LABELS[dest]}`;
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#070B18] text-[#F4F6FB]">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#F59E0B] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#070B18]"
      >
        Skip to main content
      </a>

      {/* Subtle drifting midnight-campus ambient spotlight (compositor-only, responds to Reality Drift) */}
      <div
        aria-hidden="true"
        className={`campus-ambient-glow pointer-events-none fixed inset-0 transition-all duration-700 ${DRIFT_GLOW_CLASSES[driftLevel]}`}
      />

      {/* Faint animated architectural perspective grid along lower horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[42vh] overflow-hidden opacity-45 [mask-image:linear-gradient(to_top,rgba(0,0,0,0.7)_0%,transparent_100%)]"
      >
        <div className="campus-grid-floor h-[200%] w-full origin-bottom" />
      </div>

      {/* Subtle architectural dot matrix across upper twilight sky */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 transition-opacity duration-700 [background-image:radial-gradient(#FDE68A_0.7px,transparent_0.7px)] [background-size:32px_32px] ${
          driftLevel >= 2 ? 'opacity-[0.06]' : 'opacity-[0.04]'
        }`}
      />

      {/* Premium Glass Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070B18]/86 backdrop-blur-xl">
        {/* Quiet institutional line */}
        <div className="border-b border-white/8 bg-[#050812]/90 px-4 py-1 text-center text-[11px] font-medium tracking-wide text-[#B7C5E0]">
          <span>MIT Academy of Engineering, Pune · Alandi Campus</span>
          {driftLevel >= 2 && (
            <span className="ml-2 font-mono text-[10px] text-[#2DD4BF]">
              · {getDriftLabel(driftLevel)}
            </span>
          )}
        </div>

        <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          {/* Zone 1: Custom metallic typographic crest + wordmark (triple-click Easter egg) */}
          <button
            type="button"
            onClick={handleCrestWordmarkClick}
            title="BugVersity Home (try triple-clicking)"
            className="flex shrink-0 items-center gap-3 whitespace-nowrap text-left transition-colors hover:text-[#FDE68A] cursor-pointer"
          >
            <MitaoeCrest size="sm" />
            <span className="font-display text-lg font-bold tracking-tight text-[#F8F5EE] sm:text-xl">
              BugVersity
            </span>
          </button>

          {/* Zone 2: Premium 3D Offset-by-One Tab Bar with subtle directional captions */}
          <nav
            aria-label="Portal views"
            className="hidden items-center gap-2 lg:flex"
          >
            {VIEW_ORDER.map((tabId) => {
              const isHighlightedAsPrevious = previousView === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => handleTabClick(tabId)}
                  aria-current={currentView === tabId ? 'page' : undefined}
                  className={`group flex min-w-[132px] shrink-0 flex-col items-center justify-center rounded-xl px-3.5 py-2 text-center cursor-pointer ${
                    isHighlightedAsPrevious
                      ? 'nav-tab-3d-active text-[#FEF3C7]'
                      : 'nav-tab-3d text-[#CBD5E1] hover:text-[#F8F5EE]'
                  }`}
                >
                  <span className="whitespace-nowrap font-display text-sm font-semibold leading-tight tracking-tight">
                    {VIEW_LABELS[tabId]}
                  </span>
                  <span
                    className={`mt-0.5 whitespace-nowrap font-mono text-[10px] leading-none transition-colors ${
                      isHighlightedAsPrevious
                        ? 'text-[#FDE68A]'
                        : 'text-[#8EA2C8] group-hover:text-[#2DD4BF]'
                    }`}
                  >
                    {formatTabCaption(tabId)}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Sound toggle + interactive Confusion Meter + mobile menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-[#2DD4BF]/55 bg-[#14B8A6]/18 text-[#99F6E4]'
                  : 'border-white/15 bg-[#0C1329]/90 text-[#CBD5E1] hover:border-[#FBBF24]/50 hover:text-[#F8F5EE]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Sound: {soundEnabled ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={toggleRagebaitPanel}
              aria-expanded={ragebaitOpen}
              aria-label={`Confusion meter: ${confusionCount}. Click to toggle Ragebait Meter breakdown.`}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                ragebaitOpen
                  ? 'border-[#FBBF24] bg-[#F59E0B]/24 text-[#FEF3C7]'
                  : 'border-[#F59E0B]/40 bg-[#0C1329]/90 text-[#FDE68A] hover:border-[#FBBF24]'
              }`}
            >
              <span className="hidden sm:inline">Confusion</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#FBBF24]">
                {confusionCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-portal-nav"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0C1329] text-[#F8F5EE] transition-colors hover:border-[#FBBF24]/55 hover:text-[#FDE68A] lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile/tablet collapsible 3D tab drawer */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-portal-nav"
              aria-label="Mobile portal views"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-white/10 bg-[#0A1024]/98 lg:hidden"
            >
              <div className="grid grid-cols-2 gap-2.5 p-4">
                {VIEW_ORDER.map((tabId) => {
                  const isHighlightedAsPrevious = previousView === tabId;
                  return (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => handleTabClick(tabId)}
                      aria-current={currentView === tabId ? 'page' : undefined}
                      className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl px-4 py-2.5 text-left cursor-pointer ${
                        isHighlightedAsPrevious
                          ? 'nav-tab-3d-active text-[#FEF3C7]'
                          : 'nav-tab-3d text-[#CBD5E1] hover:text-[#F8F5EE]'
                      }`}
                    >
                      <span className="font-display text-sm font-semibold">
                        {VIEW_LABELS[tabId]}
                      </span>
                      <span
                        className={`mt-0.5 font-mono text-[10px] ${
                          isHighlightedAsPrevious ? 'text-[#FDE68A]' : 'text-[#8EA2C8]'
                        }`}
                      >
                        {formatTabCaption(tabId)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main content container */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8 focus:outline-none"
      >
        <PortalUtilities />
        {children}
      </main>

      {/* Quiet Footer with required challenge disclaimer, Emergency Exit, + Easter Egg #3 */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050812]/80 px-4 pb-28 pt-7 text-center text-xs text-[#9FB0CF] backdrop-blur-md sm:pb-12">
        <p className="font-medium text-[#E2E8F0]">
          Fictional demo for MITAOE ·{' '}
          <button
            type="button"
            onClick={() =>
              triggerEasterEgg(
                'footer_confession',
                'Easter egg found! Even Prof. A. Paradox is three nested divs in a trench coat.',
              )
            }
            className="underline decoration-[#2DD4BF]/50 underline-offset-4 transition-colors hover:text-[#FDE68A] hover:decoration-[#FBBF24] cursor-pointer"
          >
            No real student data.
          </button>
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#7D91B8]">
          <span>Audio is optional and off by default.</span>
          <button
            type="button"
            onClick={() =>
              navigateDirect(
                'hallticket',
                'Emergency Exit opened Hall Ticket without resetting progress.',
              )
            }
            className="font-medium text-[#99F6E4] underline decoration-[#2DD4BF]/60 underline-offset-4 transition-colors hover:text-white cursor-pointer"
          >
            Emergency Exit
          </button>
        </div>
      </footer>

      {/* Awkward floating round Back & Home controls + wrong-way animated compass dial (bottom-left) */}
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2.5 sm:bottom-6 sm:left-6">
        <div className="glass-surface flex items-center gap-2 rounded-full p-1.5">
          <button
            type="button"
            onClick={floatingBack}
            title="Back (moves forward)"
            aria-label="Back"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#FBBF24]/50 bg-gradient-to-b from-[#1E2E54] to-[#0C1329] text-[#FDE68A] shadow-inner transition-transform duration-150 hover:scale-105 hover:border-[#FDE68A] hover:text-white active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={floatingHome}
            title="Home (moves backward)"
            aria-label="Home"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-gradient-to-b from-[#162244] to-[#0A1024] text-[#F8F5EE] shadow-inner transition-transform duration-150 hover:scale-105 hover:border-[#2DD4BF]/65 hover:text-[#99F6E4] active:scale-95 cursor-pointer"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Animated compass that visibly spins the wrong way */}
          <span
            aria-hidden="true"
            title="Misleading campus compass — spins the wrong way"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#2DD4BF]/30 bg-[#070B18]/80 text-[#2DD4BF] sm:inline-flex"
          >
            <Compass className="compass-needle-sway h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Roaming Elusive Fifth Bug (appears after 3 discoveries, holds still on keyboard focus) */}
      <RoamingBug />

      {/* Scripted Help Desk floating chat (bottom-right) */}
      <HelpDeskWidget />

      {/* Modals & Effects */}
      <BugJournalModal />
      <RegistrarPanel />
      <DiagnosticsModal />
      <AuditModal />
      <ResetConfirmModal />
      <SurvivalCertificateModal />
      <ConfettiBurst />
      <ToastStack />
    </div>
  );
}
