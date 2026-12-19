import { create } from 'zustand';
import {
  ACHIEVEMENTS,
  FAKE_BUTTON_TOASTS,
  VIEW_LABELS,
  getNextView,
  getOffsetTarget,
} from '../data/portalData';
import type {
  AchievementId,
  RegistrarPersonality,
  SpecimenId,
  ToastItem,
  ViewId,
} from '../types/portal';
import { getPreemptiveMessage, type SessionSnapshot } from '../utils/registrarBrain';
import { playSound } from '../utils/soundEngine';

const TOAST_TTL_MS = 2200;
const AUDIT_THRESHOLD = 10;
const toastTimers = new Map<string, number>();

interface PortalState {
  currentView: ViewId;
  previousView: ViewId | null;
  lastNonHomeView: Exclude<ViewId, 'home'> | null;
  lastClickedTab: ViewId | null;
  studentName: string;
  confusionCount: number;
  noticesPage: number;
  visitedNoticePages: number[];
  hallTicketDownloaded: boolean;
  skipHallTicketRevealed: boolean;
  downloadButtonDodged: boolean;
  bugJournalOpen: boolean;
  bugJournalEverOpened: boolean;
  resetModalOpen: boolean;
  certificateModalOpen: boolean;
  ragebaitOpen: boolean;
  fakeClicks: number;
  offsetNavs: number;
  arrowClicks: number;
  dodgeCount: number;
  easterEggsFound: string[];
  confettiKey: number;
  xpRaw: number;
  soundEnabled: boolean;
  unlockedAchievements: AchievementId[];
  foundSpecimens: SpecimenId[];
  toasts: ToastItem[];
  fakeLineIndex: number;

  // Institutional Memory & Advanced Ragebait Add-ons
  sessionStartedAt: number;
  navigationAttempts: number;
  backClicks: number;
  downloadAttempts: number;
  departmentVisits: Record<ViewId, number>;
  totalInteractions: number;
  preemptiveMemo: string | null;
  registrarOpen: boolean;
  registrarOverride: RegistrarPersonality | null;
  diagnosticsOpen: boolean;
  auditOpen: boolean;
  auditEverTriggered: boolean;

  toggleSound: () => void;
  playCue: (
    cue:
      | 'tab'
      | 'fake'
      | 'arrow'
      | 'horn'
      | 'nope'
      | 'discovery'
      | 'modal'
      | 'download'
      | 'reset'
      | 'bell',
  ) => void;
  setStudentName: (name: string) => void;
  setNoticesPage: (page: number) => void;
  setHallTicketDownloaded: (downloaded: boolean) => void;
  revealSkipHallTicketLink: () => void;
  markDownloadButtonDodged: () => void;
  openBugJournal: () => void;
  closeBugJournal: () => void;
  openResetModal: () => void;
  closeResetModal: () => void;
  openCertificateModal: () => void;
  closeCertificateModal: () => void;
  toggleRagebaitPanel: () => void;
  recordArrowClick: () => void;
  triggerEasterEgg: (eggId: string, toastMessage: string, withConfetti?: boolean) => void;
  clearConfetti: () => void;
  addXp: (amount: number) => void;
  unlockAchievement: (id: AchievementId, silent?: boolean) => void;
  collectSpecimen: (id: SpecimenId, silent?: boolean) => void;
  addToast: (message: string, kind?: ToastItem['kind']) => void;
  dismissToast: (id: string) => void;
  incrementConfusion: (amount?: number) => void;

  navigateByOffsetTab: (tabLabel: ViewId) => void;
  navigateDirect: (target: ViewId, message?: string) => void;
  floatingBack: () => void;
  floatingHome: () => void;
  triggerFakePill: (label?: string) => void;
  recordDownloadAttempt: () => void;
  dismissPreemptiveMemo: () => void;
  toggleRegistrar: () => void;
  setRegistrarOverride: (mode: RegistrarPersonality | null) => void;
  openDiagnostics: () => void;
  closeDiagnostics: () => void;
  openAudit: () => void;
  closeAudit: () => void;
  resetPortal: (withConfetti?: boolean) => void;
}

function buildSnapshot(state: PortalState): SessionSnapshot {
  return {
    currentView: state.currentView,
    navigationAttempts: state.navigationAttempts,
    backClicks: state.backClicks,
    fakeClicks: state.fakeClicks,
    offsetNavs: state.offsetNavs,
    arrowClicks: state.arrowClicks,
    dodgeCount: state.dodgeCount,
    downloadAttempts: state.downloadAttempts,
    confusionCount: state.confusionCount,
    totalInteractions: state.totalInteractions,
    departmentVisits: state.departmentVisits,
    elapsedSeconds: Math.max(0, Math.floor((Date.now() - state.sessionStartedAt) / 1000)),
  };
}

function clearAllToastTimers() {
  toastTimers.forEach((timerId) => window.clearTimeout(timerId));
  toastTimers.clear();
}

export const usePortalStore = create<PortalState>((set, get) => ({
  currentView: 'home',
  previousView: null,
  lastNonHomeView: null,
  lastClickedTab: null,
  studentName: '',
  confusionCount: 0,
  noticesPage: 0,
  visitedNoticePages: [0],
  hallTicketDownloaded: false,
  skipHallTicketRevealed: false,
  downloadButtonDodged: false,
  bugJournalOpen: false,
  bugJournalEverOpened: false,
  resetModalOpen: false,
  certificateModalOpen: false,
  ragebaitOpen: false,
  fakeClicks: 0,
  offsetNavs: 0,
  arrowClicks: 0,
  dodgeCount: 0,
  easterEggsFound: [],
  confettiKey: 0,
  xpRaw: 25,
  soundEnabled: false, // STRICTLY OFF BY DEFAULT
  unlockedAchievements: [],
  foundSpecimens: [],
  toasts: [],
  fakeLineIndex: 0,

  sessionStartedAt: Date.now(),
  navigationAttempts: 0,
  backClicks: 0,
  downloadAttempts: 0,
  departmentVisits: { home: 1, timetable: 0, notices: 0, hallticket: 0 },
  totalInteractions: 0,
  preemptiveMemo: null,
  registrarOpen: false,
  registrarOverride: null,
  diagnosticsOpen: false,
  auditOpen: false,
  auditEverTriggered: false,

  toggleSound: () => {
    const next = !get().soundEnabled;
    set({ soundEnabled: next });
    if (next) {
      playSound('tab', true);
    }
    get().addToast(next ? 'Sound turned On.' : 'Sound turned Off.', 'info');
  },

  playCue: (cue) => {
    playSound(cue, get().soundEnabled);
  },

  setStudentName: (name) => set({ studentName: name.slice(0, 48) }),

  setNoticesPage: (page) => {
    set((state) => {
      const visited = state.visitedNoticePages.includes(page)
        ? state.visitedNoticePages
        : [...state.visitedNoticePages, page];
      return {
        noticesPage: page,
        visitedNoticePages: visited,
        xpRaw: state.bugJournalEverOpened
          ? 100
          : Math.min(99, state.xpRaw + (state.visitedNoticePages.includes(page) ? 4 : 18)),
      };
    });

    if (get().visitedNoticePages.length >= 3) {
      get().collectSpecimen('reverse_notice');
      get().unlockAchievement('reverse_archivist');
    }
  },

  setHallTicketDownloaded: (downloaded) => {
    set((state) => ({
      hallTicketDownloaded: downloaded,
      xpRaw: downloaded ? Math.max(state.xpRaw, 99) : state.xpRaw,
    }));
    if (downloaded) {
      playSound('bell', get().soundEnabled);
    }
  },

  revealSkipHallTicketLink: () => {
    set({ skipHallTicketRevealed: true });
    get().triggerFakePill('Skip to Hall Ticket');
  },

  markDownloadButtonDodged: () => {
    playSound('nope', get().soundEnabled);
    set((state) => ({
      downloadButtonDodged: true,
      dodgeCount: state.dodgeCount + 1,
      confusionCount: state.confusionCount + 1,
      xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 8),
    }));
    get().addToast('Nope! First hover dodges — now it will sit still.', 'nav');
  },

  openBugJournal: () => {
    const firstOpen = !get().bugJournalEverOpened;
    set({ bugJournalOpen: true, bugJournalEverOpened: true, xpRaw: 100 });
    playSound(firstOpen ? 'bell' : 'modal', get().soundEnabled);
    get().unlockAchievement('certified_bug_watcher');
  },

  closeBugJournal: () => set({ bugJournalOpen: false }),

  openResetModal: () => {
    playSound('modal', get().soundEnabled);
    set({ resetModalOpen: true });
  },

  closeResetModal: () => set({ resetModalOpen: false }),

  openCertificateModal: () => {
    playSound('modal', get().soundEnabled);
    set({ certificateModalOpen: true });
  },

  closeCertificateModal: () => set({ certificateModalOpen: false }),

  toggleRagebaitPanel: () => {
    playSound('tab', get().soundEnabled);
    set((state) => ({ ragebaitOpen: !state.ragebaitOpen }));
  },

  recordArrowClick: () => {
    set((state) => {
      const nextTotal = state.totalInteractions + 1;
      const shouldAudit = !state.auditEverTriggered && nextTotal >= AUDIT_THRESHOLD;
      const nextState = {
        ...state,
        arrowClicks: state.arrowClicks + 1,
        totalInteractions: nextTotal,
        auditOpen: shouldAudit ? true : state.auditOpen,
        auditEverTriggered: shouldAudit ? true : state.auditEverTriggered,
      };
      return {
        arrowClicks: nextState.arrowClicks,
        totalInteractions: nextTotal,
        preemptiveMemo: getPreemptiveMessage(buildSnapshot(nextState), 'arrow'),
        auditOpen: nextState.auditOpen,
        auditEverTriggered: nextState.auditEverTriggered,
      };
    });
  },

  recordDownloadAttempt: () => {
    set((state) => {
      const nextTotal = state.totalInteractions + 1;
      const shouldAudit = !state.auditEverTriggered && nextTotal >= AUDIT_THRESHOLD;
      const nextState = {
        ...state,
        downloadAttempts: state.downloadAttempts + 1,
        totalInteractions: nextTotal,
        auditOpen: shouldAudit ? true : state.auditOpen,
        auditEverTriggered: shouldAudit ? true : state.auditEverTriggered,
      };
      return {
        downloadAttempts: nextState.downloadAttempts,
        totalInteractions: nextTotal,
        preemptiveMemo: getPreemptiveMessage(buildSnapshot(nextState), 'download'),
        auditOpen: nextState.auditOpen,
        auditEverTriggered: nextState.auditEverTriggered,
      };
    });
  },

  dismissPreemptiveMemo: () => set({ preemptiveMemo: null }),

  toggleRegistrar: () => {
    playSound('modal', get().soundEnabled);
    set((state) => ({ registrarOpen: !state.registrarOpen }));
  },

  setRegistrarOverride: (mode) => set({ registrarOverride: mode }),

  openDiagnostics: () => {
    playSound('bell', get().soundEnabled);
    set({ diagnosticsOpen: true });
    get().triggerEasterEgg(
      'secret_diagnostics',
      'Secret System Diagnostics unlocked.',
      false,
    );
  },

  closeDiagnostics: () => set({ diagnosticsOpen: false }),

  openAudit: () => {
    playSound('modal', get().soundEnabled);
    set({ auditOpen: true, auditEverTriggered: true });
  },

  closeAudit: () => set({ auditOpen: false }),

  triggerEasterEgg: (eggId, toastMessage, withConfetti = false) => {
    const alreadyFound = get().easterEggsFound.includes(eggId);
    playSound('bell', get().soundEnabled);
    set((state) => ({
      easterEggsFound: alreadyFound
        ? state.easterEggsFound
        : [...state.easterEggsFound, eggId],
      confettiKey: withConfetti ? state.confettiKey + 1 : state.confettiKey,
      xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + (alreadyFound ? 0 : 12)),
    }));
    get().addToast(toastMessage, 'achievement');
  },

  clearConfetti: () => set({ confettiKey: 0 }),

  addXp: (amount) =>
    set((state) => ({
      xpRaw: state.bugJournalEverOpened
        ? 100
        : Math.min(99, state.xpRaw + amount),
    })),

  unlockAchievement: (id, silent = false) => {
    const { unlockedAchievements, addToast, soundEnabled } = get();
    if (unlockedAchievements.includes(id)) return;
    const def = ACHIEVEMENTS.find((item) => item.id === id);
    if (!def) return;

    set((state) => ({
      unlockedAchievements: [...state.unlockedAchievements, id],
      xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 12),
    }));
    if (!silent) {
      if (id === 'certified_bug_watcher') {
        playSound('bell', soundEnabled);
      } else {
        playSound('discovery', soundEnabled);
      }
    }
    addToast(`Achievement unlocked: ${def.title}`, 'achievement');
  },

  collectSpecimen: (id, silent = false) => {
    const { foundSpecimens, soundEnabled } = get();
    if (foundSpecimens.includes(id)) return;
    set((state) => ({
      foundSpecimens: [...state.foundSpecimens, id],
      xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 15),
    }));
    if (!silent) {
      playSound('discovery', soundEnabled);
    }
    if (id === 'shy_specimen') {
      get().unlockAchievement('calm_keyboard_hunter', silent);
    }
  },

  addToast: (message, kind = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, message, kind }],
    }));

    const timerId = window.setTimeout(() => {
      get().dismissToast(id);
    }, TOAST_TTL_MS);

    toastTimers.set(id, timerId);
  },

  dismissToast: (id) => {
    const timerId = toastTimers.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimers.delete(id);
    }
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  incrementConfusion: (amount = 1) =>
    set((state) => ({ confusionCount: state.confusionCount + amount })),

  navigateByOffsetTab: (tabLabel) => {
    const { currentView, addToast, soundEnabled } = get();
    const target = getOffsetTarget(tabLabel);

    playSound('tab', soundEnabled);
    set((state) => {
      const nextTotal = state.totalInteractions + 1;
      const nextVisits = {
        ...state.departmentVisits,
        [target]: state.departmentVisits[target] + 1,
      };
      const shouldAudit = !state.auditEverTriggered && nextTotal >= AUDIT_THRESHOLD;
      const nextState: PortalState = {
        ...state,
        previousView: currentView,
        lastNonHomeView: currentView !== 'home' ? currentView : state.lastNonHomeView,
        lastClickedTab: tabLabel,
        currentView: target,
        offsetNavs: state.offsetNavs + 1,
        navigationAttempts: state.navigationAttempts + 1,
        departmentVisits: nextVisits,
        totalInteractions: nextTotal,
        confusionCount: state.confusionCount + 1,
        xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 10),
        auditOpen: shouldAudit ? true : state.auditOpen,
        auditEverTriggered: shouldAudit ? true : state.auditEverTriggered,
      };
      return {
        previousView: nextState.previousView,
        lastNonHomeView: nextState.lastNonHomeView,
        lastClickedTab: nextState.lastClickedTab,
        currentView: nextState.currentView,
        offsetNavs: nextState.offsetNavs,
        navigationAttempts: nextState.navigationAttempts,
        departmentVisits: nextState.departmentVisits,
        totalInteractions: nextTotal,
        confusionCount: nextState.confusionCount,
        xpRaw: nextState.xpRaw,
        preemptiveMemo: getPreemptiveMessage(buildSnapshot(nextState), 'tab'),
        auditOpen: nextState.auditOpen,
        auditEverTriggered: nextState.auditEverTriggered,
      };
    });

    // silent: true so the woody tab sound isn't cut off immediately
    get().collectSpecimen('offset_tab', true);
    addToast(
      `Clicked "${VIEW_LABELS[tabLabel]}" — opened ${VIEW_LABELS[target]}.`,
      'nav',
    );
  },

  navigateDirect: (target, message) => {
    const { currentView, addToast, soundEnabled } = get();
    if (target === currentView) {
      addToast(`You are already on ${VIEW_LABELS[target]}.`, 'info');
      return;
    }

    playSound('tab', soundEnabled);
    set((state) => {
      const nextTotal = state.totalInteractions + 1;
      const nextVisits = {
        ...state.departmentVisits,
        [target]: state.departmentVisits[target] + 1,
      };
      const nextState: PortalState = {
        ...state,
        previousView: currentView,
        lastNonHomeView: currentView !== 'home' ? currentView : state.lastNonHomeView,
        lastClickedTab: null,
        currentView: target,
        navigationAttempts: state.navigationAttempts + 1,
        departmentVisits: nextVisits,
        totalInteractions: nextTotal,
        xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 6),
      };
      return {
        previousView: nextState.previousView,
        lastNonHomeView: nextState.lastNonHomeView,
        lastClickedTab: null,
        currentView: target,
        navigationAttempts: nextState.navigationAttempts,
        departmentVisits: nextState.departmentVisits,
        totalInteractions: nextTotal,
        xpRaw: nextState.xpRaw,
        preemptiveMemo: getPreemptiveMessage(buildSnapshot(nextState), 'direct'),
      };
    });

    if (message) {
      addToast(message, 'info');
    }
  },

  floatingBack: () => {
    const { currentView, addToast, soundEnabled } = get();
    const target = getNextView(currentView);

    playSound('horn', soundEnabled);
    set((state) => {
      const nextTotal = state.totalInteractions + 1;
      const nextVisits = {
        ...state.departmentVisits,
        [target]: state.departmentVisits[target] + 1,
      };
      const shouldAudit = !state.auditEverTriggered && nextTotal >= AUDIT_THRESHOLD;
      const nextState: PortalState = {
        ...state,
        previousView: currentView,
        lastNonHomeView: currentView !== 'home' ? currentView : state.lastNonHomeView,
        lastClickedTab: null,
        currentView: target,
        offsetNavs: state.offsetNavs + 1,
        navigationAttempts: state.navigationAttempts + 1,
        backClicks: state.backClicks + 1,
        departmentVisits: nextVisits,
        totalInteractions: nextTotal,
        confusionCount: state.confusionCount + 1,
        xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 6),
        auditOpen: shouldAudit ? true : state.auditOpen,
        auditEverTriggered: shouldAudit ? true : state.auditEverTriggered,
      };
      return {
        previousView: nextState.previousView,
        lastNonHomeView: nextState.lastNonHomeView,
        lastClickedTab: null,
        currentView: target,
        offsetNavs: nextState.offsetNavs,
        navigationAttempts: nextState.navigationAttempts,
        backClicks: nextState.backClicks,
        departmentVisits: nextState.departmentVisits,
        totalInteractions: nextTotal,
        confusionCount: nextState.confusionCount,
        xpRaw: nextState.xpRaw,
        preemptiveMemo: getPreemptiveMessage(buildSnapshot(nextState), 'back'),
        auditOpen: nextState.auditOpen,
        auditEverTriggered: nextState.auditEverTriggered,
      };
    });

    // silent: true so the tiny bicycle horn finishes cleanly
    get().collectSpecimen('offset_tab', true);
    addToast(`Back stepped forward to ${VIEW_LABELS[target]}.`, 'nav');
  },

  floatingHome: () => {
    const { currentView, lastNonHomeView, addToast, soundEnabled } = get();
    const fallbackTarget: Exclude<ViewId, 'home'> =
      lastNonHomeView && lastNonHomeView !== currentView
        ? lastNonHomeView
        : currentView === 'timetable'
          ? 'notices'
          : 'timetable';

    playSound('tab', soundEnabled);
    set((state) => {
      const nextTotal = state.totalInteractions + 1;
      const nextVisits = {
        ...state.departmentVisits,
        [fallbackTarget]: state.departmentVisits[fallbackTarget] + 1,
      };
      const shouldAudit = !state.auditEverTriggered && nextTotal >= AUDIT_THRESHOLD;
      const nextState: PortalState = {
        ...state,
        previousView: currentView,
        lastNonHomeView: currentView !== 'home' ? currentView : state.lastNonHomeView,
        lastClickedTab: null,
        currentView: fallbackTarget,
        navigationAttempts: state.navigationAttempts + 1,
        departmentVisits: nextVisits,
        totalInteractions: nextTotal,
        confusionCount: state.confusionCount + 1,
        xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 6),
        auditOpen: shouldAudit ? true : state.auditOpen,
        auditEverTriggered: shouldAudit ? true : state.auditEverTriggered,
      };
      return {
        previousView: nextState.previousView,
        lastNonHomeView: nextState.lastNonHomeView,
        lastClickedTab: null,
        currentView: fallbackTarget,
        navigationAttempts: nextState.navigationAttempts,
        departmentVisits: nextState.departmentVisits,
        totalInteractions: nextTotal,
        confusionCount: nextState.confusionCount,
        xpRaw: nextState.xpRaw,
        preemptiveMemo: getPreemptiveMessage(buildSnapshot(nextState), 'home'),
        auditOpen: nextState.auditOpen,
        auditEverTriggered: nextState.auditEverTriggered,
      };
    });

    addToast(
      lastNonHomeView
        ? `Home returned to ${VIEW_LABELS[fallbackTarget]}.`
        : `No earlier page yet — detoured to ${VIEW_LABELS[fallbackTarget]}.`,
      'nav',
    );
  },

  triggerFakePill: (label) => {
    const { fakeLineIndex, addToast, soundEnabled } = get();
    const line =
      FAKE_BUTTON_TOASTS[fakeLineIndex % FAKE_BUTTON_TOASTS.length];

    playSound('fake', soundEnabled);
    set((state) => {
      const nextTotal = state.totalInteractions + 1;
      const shouldAudit = !state.auditEverTriggered && nextTotal >= AUDIT_THRESHOLD;
      const nextState: PortalState = {
        ...state,
        fakeClicks: state.fakeClicks + 1,
        totalInteractions: nextTotal,
        confusionCount: state.confusionCount + 1,
        fakeLineIndex: state.fakeLineIndex + 1,
        xpRaw: state.bugJournalEverOpened ? 100 : Math.min(99, state.xpRaw + 12),
        auditOpen: shouldAudit ? true : state.auditOpen,
        auditEverTriggered: shouldAudit ? true : state.auditEverTriggered,
      };
      return {
        fakeClicks: nextState.fakeClicks,
        totalInteractions: nextTotal,
        confusionCount: nextState.confusionCount,
        fakeLineIndex: nextState.fakeLineIndex,
        xpRaw: nextState.xpRaw,
        preemptiveMemo: getPreemptiveMessage(buildSnapshot(nextState), 'fake'),
        auditOpen: nextState.auditOpen,
        auditEverTriggered: nextState.auditEverTriggered,
      };
    });

    addToast(label ? `${line} (${label})` : line, 'fake');
    // silent: true so the coin-jingle-into-deflating-balloon finishes cleanly!
    get().collectSpecimen('shiny_pill', true);
    get().unlockAchievement('gloss_enthusiast', true);
  },

  resetPortal: (withConfetti = false) => {
    const soundEnabled = get().soundEnabled;
    clearAllToastTimers();
    playSound('reset', soundEnabled);
    set((state) => ({
      currentView: 'home',
      previousView: null,
      lastNonHomeView: null,
      lastClickedTab: null,
      studentName: '',
      confusionCount: 0,
      noticesPage: 0,
      visitedNoticePages: [0],
      hallTicketDownloaded: false,
      skipHallTicketRevealed: false,
      downloadButtonDodged: false,
      bugJournalOpen: false,
      bugJournalEverOpened: false,
      resetModalOpen: false,
      certificateModalOpen: false,
      ragebaitOpen: false,
      fakeClicks: 0,
      offsetNavs: 0,
      arrowClicks: 0,
      dodgeCount: 0,
      easterEggsFound: [],
      confettiKey: withConfetti ? state.confettiKey + 1 : 0,
      xpRaw: 25,
      unlockedAchievements: [],
      foundSpecimens: [],
      toasts: [],
      fakeLineIndex: 0,
      sessionStartedAt: Date.now(),
      navigationAttempts: 0,
      backClicks: 0,
      downloadAttempts: 0,
      departmentVisits: { home: 1, timetable: 0, notices: 0, hallticket: 0 },
      totalInteractions: 0,
      preemptiveMemo: null,
      registrarOpen: false,
      registrarOverride: null,
      diagnosticsOpen: false,
      auditOpen: false,
      auditEverTriggered: false,
    }));
    get().addToast(
      withConfetti
        ? 'Portal reset with maximum drama.'
        : 'Portal reset. Everything is calm again.',
      'reset',
    );
  },
}));
