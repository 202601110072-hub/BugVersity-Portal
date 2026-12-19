export type ViewId = 'home' | 'timetable' | 'notices' | 'hallticket';

export interface ToastItem {
  id: string;
  message: string;
  kind: 'fake' | 'nav' | 'info' | 'reset' | 'achievement';
}

export interface NoticeItem {
  id: number;
  title: string;
  date: string;
  summary: string;
  hasHallTicketLink?: boolean;
}

export type AchievementId =
  | 'gloss_enthusiast'
  | 'compass_rebel'
  | 'reverse_archivist'
  | 'calm_keyboard_hunter'
  | 'back_of_card_scholar'
  | 'certified_bug_watcher';

export type SpecimenId =
  | 'shiny_pill'
  | 'offset_tab'
  | 'swapped_arrow'
  | 'reverse_notice'
  | 'shy_specimen';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
}

export interface SpecimenDef {
  id: SpecimenId;
  number: string;
  name: string;
  hint: string;
}

export type RegistrarPersonality = 'formal' | 'suspicious' | 'hostile';

