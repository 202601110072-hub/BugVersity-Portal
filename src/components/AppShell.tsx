import { useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Home, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { VIEW_LABELS, VIEW_ORDER } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';
import { BugJournalModal } from './BugJournalModal';
import { ConfettiBurst } from './ConfettiBurst';
import { HelpDeskWidget } from './HelpDeskWidget';
import { MitaoeCrest } from './MitaoeCrest';
import { PortalUtilities } from './PortalUtilities';
import { ResetConfirmModal } from './ResetConfirmModal';
import { SurvivalCertificateModal } from './SurvivalCertificateModal';
import { ToastStack } from './ToastStack';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const crestClicksRef = useRef<{ count: number; lastAt: number }>({
    count: 0,
    lastAt: 0,
  });

  const currentView = usePortalStore((state) => state.currentView);
  const previousView = usePortalStore((state) => state.previousView);
  const confusionCount = usePortalStore((state) => state.confusionCount);
  const ragebaitOpen = usePortalStore((state) => state.ragebaitOpen);
  const soundEnabled = usePortalStore((state) => state.soundEnabled);
  const toggleSound = usePortalStore((state) => state.toggleSound);
  const toggleRagebaitPanel = usePortalStore((state) => state.toggleRagebaitPanel);
  const triggerEasterEgg = usePortalStore((state) => state.triggerEasterEgg);
  const navigateByOffsetTab = usePortalStore((state) => state.navigateByOffsetTab);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const floatingBack = usePortalStore((state) => state.floatingBack);
  const floatingHome = usePortalStore((state) => state.floatingHome);

  const handleTabClick = (tabId: typeof VIEW_ORDER[number]) => {
    navigateByOffsetTab(tabId);
    setMobileMenuOpen(false);
  };

  // Easter Egg #1: triple-clicking the typographic crest unlocks the secret pigeon perch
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

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1224] text-[#F4F6FB]">
      {/* Subtle layered twilight campus ambient depth (compositor-only) */}
      <div
        aria-hidden="true"
        className="campus-ambient-glow pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_-8%,rgba(245,158,11,0.14),transparent_62%),radial-gradient(ellipse_48%_36%_at_88%_92%,rgba(59,130,246,0.08),transparent_70%)]"
      />

      {/* Subtle architectural dot grid for quiet campus depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.045] [background-image:radial-gradient(#FDE68A_0.75px,transparent_0.75px)] [background-size:28px_28px]"
      />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#1E2E54]/85 bg-[#0B1224]/92 backdrop-blur-md">
        {/* Quiet institutional line */}
        <div className="border-b border-[#1E2E54]/60 bg-[#070C1A]/95 px-4 py-1 text-center text-[11px] font-medium text-[#A7B6D4]">
          MIT Academy of Engineering, Pune · Alandi Campus
        </div>

        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
          {/* Zone 1: Typographic crest + wordmark (triple-click Easter egg) */}
          <button
            type="button"
            onClick={handleCrestWordmarkClick}
            title="BugVersity Home (try triple-clicking)"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left transition-colors hover:text-[#FBBF24] cursor-pointer"
          >
            <MitaoeCrest compact />
            <span className="font-display text-lg font-bold tracking-tight text-[#F4F6FB] sm:text-xl">
              BugVersity
            </span>
          </button>

          {/* Zone 2: Offset-by-one tabs (active style highlights the view just LEFT) */}
          <nav
            aria-label="Portal views"
            className="hidden items-center gap-1 lg:flex"
          >
            {VIEW_ORDER.map((tabId) => {
              const isHighlightedAsPrevious = previousView === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => handleTabClick(tabId)}
                  aria-current={currentView === tabId ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    isHighlightedAsPrevious
                      ? 'bg-[#F59E0B]/16 text-[#FDE68A] ring-1 ring-inset ring-[#F59E0B]/40'
                      : 'text-[#A7B6D4] hover:bg-[#15213F] hover:text-[#F4F6FB]'
                  }`}
                >
                  {VIEW_LABELS[tabId]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Sound toggle + interactive Ragebait/Confusion Meter chip + mobile menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-[#FBBF24]/55 bg-[#F59E0B]/18 text-[#FDE68A]'
                  : 'border-[#2C4070] bg-[#101A32] text-[#A7B6D4] hover:border-[#F59E0B]/45 hover:text-[#F4F6FB]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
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
                  ? 'border-[#FBBF24] bg-[#F59E0B]/22 text-[#FEF3C7]'
                  : 'border-[#F59E0B]/35 bg-[#101A32] text-[#FDE68A] hover:border-[#FBBF24]'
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1E2E54] bg-[#101A32] text-[#F4F6FB] transition-colors hover:border-[#F59E0B]/50 hover:text-[#FBBF24] lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile/tablet collapsible tab drawer */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-portal-nav"
              aria-label="Mobile portal views"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-[#1E2E54] bg-[#101A32] lg:hidden"
            >
              <div className="grid grid-cols-2 gap-2 p-4">
                {VIEW_ORDER.map((tabId) => {
                  const isHighlightedAsPrevious = previousView === tabId;
                  return (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => handleTabClick(tabId)}
                      aria-current={currentView === tabId ? 'page' : undefined}
                      className={`min-h-[44px] whitespace-nowrap rounded-md px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                        isHighlightedAsPrevious
                          ? 'bg-[#F59E0B]/18 text-[#FDE68A] ring-1 ring-inset ring-[#F59E0B]/40'
                          : 'bg-[#15213F] text-[#CBD5E1] hover:text-[#F4F6FB]'
                      }`}
                    >
                      {VIEW_LABELS[tabId]}
                    </button>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main content container */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <PortalUtilities />
        {children}
      </main>

      {/* Quiet Footer with required challenge disclaimer + Easter Egg #3 */}
      <footer className="relative z-10 border-t border-[#1E2E54]/80 bg-[#070C1A]/75 px-4 pb-28 pt-6 text-center text-xs text-[#9FB0CF] sm:pb-12">
        <p className="font-medium text-[#CBD5E1]">
          Built for the MITAOE BUG_03 challenge.{' '}
          <button
            type="button"
            onClick={() =>
              triggerEasterEgg(
                'footer_confession',
                'Easter egg found! Even Prof. A. Paradox is three nested divs in a trench coat.',
              )
            }
            className="underline decoration-[#2C4070] underline-offset-4 transition-colors hover:text-[#FDE68A] hover:decoration-[#F59E0B] cursor-pointer"
          >
            No real student data used.
          </button>
        </p>
        <p className="mt-1.5 text-[11px] text-[#7D91B8]">
          Fictional departments &amp; humour aimed purely at the portal · Audio is optional and off by default.
        </p>
      </footer>

      {/* Floating awkward Back & Home round buttons (bottom-left) */}
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2.5 sm:bottom-6 sm:left-6">
        <button
          type="button"
          onClick={floatingBack}
          title="Back"
          aria-label="Back"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-[#101A32]/95 text-[#FDE68A] shadow-lg shadow-black/40 backdrop-blur-md transition-transform duration-150 hover:scale-105 hover:border-[#FBBF24] hover:text-[#FBBF24] active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={floatingHome}
          title="Home"
          aria-label="Home"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#2C4070] bg-[#101A32]/95 text-[#F4F6FB] shadow-lg shadow-black/40 backdrop-blur-md transition-transform duration-150 hover:scale-105 hover:border-[#F59E0B]/60 hover:text-[#FDE68A] active:scale-95 cursor-pointer"
        >
          <Home className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Scripted Help Desk floating chat (bottom-right) */}
      <HelpDeskWidget />

      {/* Modals & Effects */}
      <BugJournalModal />
      <ResetConfirmModal />
      <SurvivalCertificateModal />
      <ConfettiBurst />
      <ToastStack />
    </div>
  );
}
