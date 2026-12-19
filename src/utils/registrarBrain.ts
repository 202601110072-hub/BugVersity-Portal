import { VIEW_LABELS } from '../data/portalData';
import type { RegistrarPersonality, ViewId } from '../types/portal';

export interface SessionSnapshot {
  currentView: ViewId;
  navigationAttempts: number;
  backClicks: number;
  fakeClicks: number;
  offsetNavs: number;
  arrowClicks: number;
  dodgeCount: number;
  downloadAttempts: number;
  confusionCount: number;
  totalInteractions: number;
  departmentVisits: Record<ViewId, number>;
  elapsedSeconds: number;
}

export function getRealityDriftLevel(totalInteractions: number): 0 | 1 | 2 | 3 {
  if (totalInteractions >= 16) return 3;
  if (totalInteractions >= 10) return 2;
  if (totalInteractions >= 5) return 1;
  return 0;
}

export function getDriftLabel(level: 0 | 1 | 2 | 3): string {
  switch (level) {
    case 3:
      return 'Severe Institutional Drift';
    case 2:
      return 'Unstable Corridor';
    case 1:
      return 'Mild Spatial Deviation';
    default:
      return 'Nominal (Temporarily)';
  }
}

export function getAutoRegistrarPersonality(
  totalInteractions: number,
  backClicks: number,
  fakeClicks: number,
): RegistrarPersonality {
  if (totalInteractions >= 12 || backClicks >= 3 || fakeClicks >= 4) {
    return 'hostile';
  }
  if (totalInteractions >= 6 || backClicks >= 2 || fakeClicks >= 2) {
    return 'suspicious';
  }
  return 'formal';
}

export function getMostVisitedView(visits: Record<ViewId, number>): ViewId {
  let best: ViewId = 'home';
  let max = -1;
  (['home', 'timetable', 'notices', 'hallticket'] as const).forEach((view) => {
    if (visits[view] > max) {
      max = visits[view];
      best = view;
    }
  });
  return best;
}

export function getAdministrativeResistance(snapshot: SessionSnapshot): number {
  return Math.min(
    100,
    snapshot.backClicks * 12 +
      snapshot.fakeClicks * 10 +
      snapshot.offsetNavs * 6 +
      snapshot.arrowClicks * 5 +
      snapshot.dodgeCount * 15 +
      snapshot.downloadAttempts * 8,
  );
}

// Pre-emptive bureaucracy lines reacting to actual recent session patterns
export function getPreemptiveMessage(
  snapshot: SessionSnapshot,
  trigger: 'tab' | 'back' | 'home' | 'fake' | 'direct' | 'arrow' | 'download',
): string {
  if (trigger === 'back') {
    if (snapshot.backClicks >= 3) {
      return 'Your exit strategy has been identified and respectfully redirected forward.';
    }
    return 'Repeated Back usage logged. The portal now considers you an optimist.';
  }

  if (trigger === 'home') {
    return 'Returning Home? Interesting assumption about where Home is.';
  }

  if (trigger === 'fake') {
    if (snapshot.fakeClicks >= 3) {
      return `Shiny button count: ${snapshot.fakeClicks}. We admire your commitment to aesthetics.`;
    }
    return 'That gradient pill was purely ceremonial. Noted in your permanent fictional file.';
  }

  if (trigger === 'download') {
    if (snapshot.downloadAttempts >= 2) {
      return 'Second download attempt detected. The rubber stamp is warming up suspiciously.';
    }
    return 'Hall Ticket request queued ahead of three imaginary pigeons.';
  }

  if (trigger === 'arrow') {
    if (snapshot.arrowClicks >= 3) {
      return 'You have argued with the swapped arrows enough times to earn honorary tenure.';
    }
    return 'Direction verified against Pune rush-hour standards.';
  }

  if (snapshot.currentView === 'timetable' && snapshot.departmentVisits.timetable >= 2) {
    return 'You are probably looking for the timetable again. We admire your optimism.';
  }

  if (snapshot.currentView === 'notices' && snapshot.departmentVisits.notices >= 2) {
    return 'Checking Notices repeatedly will not move Notice 1 off the final page.';
  }

  if (snapshot.currentView === 'hallticket') {
    return 'Block C, Room 000 has been notified of your arrival. Expect polite resistance.';
  }

  if (snapshot.elapsedSeconds >= 90) {
    return `You have spent ${snapshot.elapsedSeconds}s here. Productivity consultants are taking notes.`;
  }

  return `Transition logged to ${VIEW_LABELS[snapshot.currentView]}. Keep reading the underlined text.`;
}

// Deterministic multi-personality Registrar responses grounded in real session data
export function getRegistrarStatements(
  personality: RegistrarPersonality,
  snapshot: SessionSnapshot,
): { greeting: string; observations: string[]; directive: string } {
  const topView = VIEW_LABELS[getMostVisitedView(snapshot.departmentVisits)];
  const mins = Math.floor(snapshot.elapsedSeconds / 60);
  const secs = snapshot.elapsedSeconds % 60;
  const timeLabel = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  if (personality === 'hostile') {
    return {
      greeting:
        'Oh, splendid. The human who treats Back like a magic carpet is still here.',
      observations: [
        `You have clicked shiny decoy pills ${snapshot.fakeClicks} time${snapshot.fakeClicks === 1 ? '' : 's'}. They are gradients, not portals.`,
        `Back button presses: ${snapshot.backClicks}. It goes forward. I have stopped pretending this is accidental.`,
        `You spent ${timeLabel} lingering mostly inside ${topView}.`,
      ],
      directive:
        'Take your SAMPLE hall ticket from the underlined link and leave before Block C, Room 000 files a counter-complaint.',
    };
  }

  if (personality === 'suspicious') {
    return {
      greeting:
        'Wait a moment. Your navigation pattern is... unusually persistent.',
      observations: [
        `${snapshot.navigationAttempts} navigation attempts logged in ${timeLabel}. Why so curious about ${topView}?`,
        `${snapshot.offsetNavs} offset tab hop${snapshot.offsetNavs === 1 ? '' : 's'} recorded. Are you memorizing the ring?`,
        `Download attempts so far: ${snapshot.downloadAttempts}. No stamp bypasses will be tolerated.`,
      ],
      directive:
        'Proceed carefully. We noticed you looking closely at plain underlined text.',
    };
  }

  return {
    greeting:
      'Good day, Scholar. The Office of Ceremonial Procedure acknowledges your presence.',
    observations: [
      `Session duration: ${timeLabel} across ${snapshot.navigationAttempts} recorded navigation${snapshot.navigationAttempts === 1 ? '' : 's'}.`,
      `Primary department visited: ${topView}. All data remains strictly fictional (SAMPLE).`,
      `Current resistance index: ${getAdministrativeResistance(snapshot)}%.`,
    ],
    directive:
      'Kindly submit all reasonable expectations in triplicate before consulting the Notices archive.',
  };
}

export function getAuditVerdict(snapshot: SessionSnapshot): string {
  if (snapshot.fakeClicks >= 4) return 'Chronic Gradient Enthusiast';
  if (snapshot.backClicks >= 3) return 'Certified Forward-Back Strategist';
  if (snapshot.downloadAttempts >= 2) return 'Persistent Hall Ticket Challenger';
  if (snapshot.confusionCount >= 10) return 'High-Yield Ragebait Survivor';
  return 'Mildly Suspicious Campus Visitor';
}

export const BOSS_FIGHT_REJECTION_REASONS: readonly string[] = [
  'Rejected: Missing triangular stamp from Prof. A. Paradox.',
  'Rejected: Alandi gate pigeon requested a second opinion on your 74.9% attendance.',
  'Rejected: Your Hall Ticket margin is 0.4 pixels too confident.',
  'Rejected: Notice 1 was not read with sufficient theatrical sighing.',
  'Rejected: Block C, Room 000 temporarily stepped out for chai.',
];
