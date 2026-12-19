import type { NoticeItem, ViewId } from '../types/portal';

export const VIEW_ORDER: readonly ViewId[] = [
  'home',
  'timetable',
  'notices',
  'hallticket',
];

export const VIEW_LABELS: Record<ViewId, string> = {
  home: 'Home',
  timetable: 'Timetable',
  notices: 'Notices',
  hallticket: 'HallTicket',
};

export const FAKE_BUTTON_TOASTS: readonly string[] = [
  'Shiny. Convincing. Completely decorative.',
  'Shiny. Convincing. Completely decorative. (Just a label!)',
  'Pune traffic called. It wants its sense of direction back.',
  'Shiny. Convincing. Completely decorative. That pill went to art school.',
  'Confidence: 100%. Functionality: 0%.',
  'Nice click! Try a plain underlined link near the Indrayani lawn.',
  'The gradient works very hard. The button does not.',
  'Attendance: 99.9% — verified by a confident pigeon near the Alandi gate.',
  'Bold of you to trust a pill that sparkles.',
  'Pro tip: the Last-Bench Link actually does things.',
];

export const SAMPLE_STUDENT = {
  defaultGreetingName: 'Scholar',
  rollNumber: 'MITAOE-SAMPLE-0404',
  program: 'B.Tech — Department of Applied Confusion Engineering (Fictional)',
  semester: 'Semester VII · Fictional Term',
  examCentre: 'Block C, Room 000. Yes, really.',
};

export const MITAOE_CREDIT_LINE =
  'Fictional demo for MITAOE · No real student data.';

export const NOTICE_OF_THE_DAY = {
  label: 'Notice of the day',
  text: 'Attendance requirement: 75%. Yours: 74.9%.',
  footnote:
    'Attendance: 99.9% — verified by a confident pigeon near the Alandi gate.',
};

export const BUGVERSITY_RANKS = [
  { id: 'explorer', label: 'First-Year Explorer', minXp: 0 },
  { id: 'rookie', label: 'Lab Bench Rookie', minXp: 50 },
  { id: 'debugger', label: 'MITAOE Maze Debugger', minXp: 100 },
] as const;

export function getBugversityRank(xp: number): string {
  if (xp >= 100) return 'MITAOE Maze Debugger';
  if (xp >= 50) return 'Lab Bench Rookie';
  return 'First-Year Explorer';
}

// Ordered chronologically (Notice 1 first) — Notices view renders them reversed, 2 per page.
export const SAMPLE_NOTICES: readonly NoticeItem[] = [
  {
    id: 1,
    title: 'Sample Examination Hall Ticket Release',
    date: '18 Dec 2026',
    summary:
      'Your fictional SAMPLE hall ticket is ready for Exam centre: Block C, Room 000. Yes, really. Open it via the plain underlined link below.',
    hasHallTicketLink: true,
  },
  {
    id: 2,
    title: 'Library Quiet Zone Calibration',
    date: '15 Dec 2026',
    summary:
      'The Indrayani wing silence meter has been recalibrated after a highlighter clicked too loudly.',
  },
  {
    id: 3,
    title: 'Missing Notice Relocation Memo',
    date: '12 Dec 2026',
    summary:
      'The notice about the missing notice has been moved to page 2 of 3.',
  },
  {
    id: 4,
    title: 'Alandi Gate Clock Tower Advisory',
    date: '09 Dec 2026',
    summary:
      'The fictional portal clock runs four minutes fast to encourage brisk walking and dramatic entrances.',
  },
  {
    id: 5,
    title: 'Parking Pass Color Reversal',
    date: '05 Dec 2026',
    summary:
      'Pune traffic called. It wants its sense of direction back. Amber stickers now mark blue zones.',
  },
];

export interface TimetableSlot {
  subject: string;
  code: string;
  room: string;
  instructor: string;
  note: string;
}

export interface TimetableRow {
  time: string;
  days: Record<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri', TimetableSlot | null>;
}

export const TIMETABLE_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

export const SAMPLE_TIMETABLE: readonly TimetableRow[] = [
  {
    time: '09:00 – 10:00',
    days: {
      Mon: {
        subject: 'Applied Confusion Systems',
        code: 'ACS-401',
        room: 'Block C, Room 000 (SAMPLE)',
        instructor: 'Prof. A. Paradox',
        note: 'Dept. of Applied Confusion Engineering (fictional).',
      },
      Tue: {
        subject: 'Swapped Arrow Logic',
        code: 'SAL-403',
        room: 'Indrayani Lab 202 (SAMPLE)',
        instructor: 'Dr. N. Nullpointer',
        note: 'School of Reverse Navigation (fictional).',
      },
      Wed: {
        subject: 'Applied Confusion Systems',
        code: 'ACS-401',
        room: 'Block C, Room 000 (SAMPLE)',
        instructor: 'Prof. A. Paradox',
        note: 'Verified by a confident pigeon near the Alandi gate.',
      },
      Thu: {
        subject: 'Decorative Pill Theory',
        code: 'DPT-405',
        room: 'Studio Alandi-12 (SAMPLE)',
        instructor: 'Prof. G. Gradient',
        note: 'Glossy buttons only; functionality strictly prohibited.',
      },
      Fri: {
        subject: 'Clock Tower Timekeeping',
        code: 'CLK-409',
        room: 'Lawn D-01 (SAMPLE)',
        instructor: 'Prof. K. Clockwork',
        note: 'Starts four minutes before you arrive.',
      },
    },
  },
  {
    time: '10:15 – 11:15',
    days: {
      Mon: {
        subject: 'Swapped Arrow Logic',
        code: 'SAL-403',
        room: 'Indrayani Lab 202 (SAMPLE)',
        instructor: 'Dr. N. Nullpointer',
        note: 'Practice nodding calmly when Back goes forward.',
      },
      Tue: {
        subject: 'Offset Tab Architecture',
        code: 'OTA-402',
        room: 'Lab B-304 (SAMPLE)',
        instructor: 'Dr. M. Margin',
        note: 'Open the Notices tab to discover the Hall Ticket shortcut.',
      },
      Wed: {
        subject: 'Decorative Pill Theory',
        code: 'DPT-405',
        room: 'Studio Alandi-12 (SAMPLE)',
        instructor: 'Prof. G. Gradient',
        note: 'Box shadows must outweigh practical utility.',
      },
      Thu: {
        subject: 'Offset Tab Architecture',
        code: 'OTA-402',
        room: 'Lab B-304 (SAMPLE)',
        instructor: 'Dr. M. Margin',
        note: 'Highlight the tab you just left for maximum poise.',
      },
      Fri: null,
    },
  },
  {
    time: '11:30 – 12:30',
    days: {
      Mon: null,
      Tue: {
        subject: 'Reverse Notice Reading',
        code: 'RNR-406',
        room: 'Hall A-108 (SAMPLE)',
        instructor: 'Prof. T. Timeout',
        note: 'The notice about the missing notice is on page 2 of 3.',
      },
      Wed: {
        subject: 'Clock Tower Timekeeping',
        code: 'CLK-409',
        room: 'Lawn D-01 (SAMPLE)',
        instructor: 'Prof. K. Clockwork',
        note: 'Outdoor lab cancelled if the sun sets too early.',
      },
      Thu: {
        subject: 'Reverse Notice Reading',
        code: 'RNR-406',
        room: 'Hall A-108 (SAMPLE)',
        instructor: 'Prof. T. Timeout',
        note: 'Two notices per page, never in chronological order.',
      },
      Fri: {
        subject: 'Sample Hall Ticket Lab',
        code: 'SHL-408',
        room: 'Block C, Room 000 (SAMPLE)',
        instructor: 'Dr. S. Watermark',
        note: 'Diagonal SAMPLE stamps checked at the door.',
      },
    },
  },
  {
    time: '13:30 – 15:00',
    days: {
      Mon: {
        subject: 'Sample Hall Ticket Lab',
        code: 'SHL-408',
        room: 'Block C, Room 000 (SAMPLE)',
        instructor: 'Dr. S. Watermark',
        note: 'PNG export workshop with fictional roll numbers only.',
      },
      Tue: null,
      Wed: {
        subject: 'Chai Queue Optimization',
        code: 'CQO-404',
        room: 'Alandi Canteen Pavilion (SAMPLE)',
        instructor: 'Prof. R. Refill',
        note: 'Department of Snack Ergonomics (fictional).',
      },
      Thu: null,
      Fri: {
        subject: 'Open Confusion Clinic',
        code: 'OCC-410',
        room: 'Indrayani Atrium (SAMPLE)',
        instructor: 'Prof. A. Paradox',
        note: 'Bring your highest Confusion Meter count.',
      },
    },
  },
];

export interface ExamEntry {
  code: string;
  subject: string;
  date: string;
  time: string;
  room: string;
}

export const SAMPLE_EXAMS: readonly ExamEntry[] = [
  {
    code: 'ACS-401',
    subject: 'Applied Confusion Systems',
    date: '04 Jan 2027',
    time: '09:30 – 12:30',
    room: 'Block C, Room 000 (SAMPLE)',
  },
  {
    code: 'OTA-402',
    subject: 'Offset Tab Architecture',
    date: '06 Jan 2027',
    time: '09:30 – 12:30',
    room: 'Indrayani Lab 304 (SAMPLE)',
  },
  {
    code: 'SAL-403',
    subject: 'Swapped Arrow Logic',
    date: '08 Jan 2027',
    time: '14:00 – 17:00',
    room: 'Alandi Wing B-202 (SAMPLE)',
  },
  {
    code: 'RNR-406',
    subject: 'Reverse Notice Reading',
    date: '11 Jan 2027',
    time: '09:30 – 12:30',
    room: 'Hall A-108 (SAMPLE)',
  },
  {
    code: 'SHL-408',
    subject: 'Sample Hall Ticket Lab',
    date: '13 Jan 2027',
    time: '14:00 – 16:00',
    room: 'Block C, Room 000 (SAMPLE)',
  },
];

export const WRONG_BREADCRUMB_PATHS: Record<ViewId, readonly string[]> = {
  home: ['BugVersity', 'Alandi Gate', 'Pigeon Post'],
  timetable: ['BugVersity', 'Canteen Queue', 'Tea Voucher'],
  notices: ['BugVersity', 'Missing Notice', 'Page 2 of 3'],
  hallticket: ['BugVersity', 'Block C', 'Room 000?'],
};

export const REAL_BREADCRUMB_PATHS: Record<ViewId, readonly string[]> = {
  home: ['BugVersity', 'Home'],
  timetable: ['BugVersity', 'Timetable'],
  notices: ['BugVersity', 'Notices'],
  hallticket: ['BugVersity', 'Hall Ticket'],
};

export const WHIMSICAL_SEARCH_RESULTS: readonly {
  title: string;
  location: string;
  snippet: string;
}[] = [
  {
    title: 'Confident Pigeon Attendance Certificate',
    location: 'Alandi Gate · Perch 2',
    snippet: 'Attendance: 99.9% — verified by a confident pigeon near the Alandi gate.',
  },
  {
    title: 'Notice About the Missing Notice',
    location: 'Archive · Page 2 of 3',
    snippet: 'The notice about the missing notice has been moved to page 2 of 3.',
  },
  {
    title: 'Pune Traffic Direction Manual',
    location: 'Indrayani Desk · Unopened',
    snippet: 'Pune traffic called. It wants its sense of direction back.',
  },
  {
    title: 'Block C Room 000 Floor Plan',
    location: 'Fictional Blueprint · Door #0',
    snippet: 'Exam centre: Block C, Room 000. Yes, really.',
  },
  {
    title: 'Last-Bench Link Sighting Report',
    location: 'Notice 1 · Final Page',
    snippet: 'Plain underlined text spotted behaving honestly under pressure.',
  },
];

export const HELP_DESK_REPLIES: readonly string[] = [
  'Pune traffic called. It wants its sense of direction back.',
  'The notice about the missing notice has been moved to page 2 of 3.',
  'Attendance: 99.9% — verified by a confident pigeon near the Alandi gate.',
  'Exam centre: Block C, Room 000. Yes, really.',
  'Please submit fictional Form 7B to unlock fictional Form 7A.',
  'Have you tried clicking something less shiny?',
];

export const ACHIEVEMENTS: readonly {
  id:
    | 'gloss_enthusiast'
    | 'compass_rebel'
    | 'reverse_archivist'
    | 'calm_keyboard_hunter'
    | 'back_of_card_scholar'
    | 'certified_bug_watcher';
  title: string;
  description: string;
}[] = [
  {
    id: 'gloss_enthusiast',
    title: 'Trusted the Shiny Thing',
    description: 'Fell for The Alandi Shortcut glossy decoy badge.',
  },
  {
    id: 'compass_rebel',
    title: 'Directionally Challenged',
    description: 'Braved The Pune Traffic Arrow inside Notices.',
  },
  {
    id: 'reverse_archivist',
    title: 'Reverse Archivist',
    description: 'Read all three tiny Notice maze folders (2-1-2).',
  },
  {
    id: 'calm_keyboard_hunter',
    title: 'The Bug That Knew Too Much',
    description: 'You chased a decorative element across an entire campus portal. Respect.',
  },
  {
    id: 'back_of_card_scholar',
    title: 'Back-of-Card Scholar',
    description: 'Flipped the Hall Ticket to inspect Room 000 rules.',
  },
  {
    id: 'certified_bug_watcher',
    title: 'MITAOE Maze Debugger',
    description: 'Opened the Bug Journal and unlocked 100% XP.',
  },
];

export const SPECIMENS: readonly {
  id:
    | 'shiny_pill'
    | 'offset_tab'
    | 'swapped_arrow'
    | 'reverse_notice'
    | 'shy_specimen';
  number: string;
  name: string;
  hint: string;
}[] = [
  {
    id: 'shiny_pill',
    number: '01',
    name: 'The Alandi Shortcut',
    hint: 'Click any glossy fake pill button.',
  },
  {
    id: 'offset_tab',
    number: '02',
    name: 'The Indrayani Loop',
    hint: 'Click an offset tab or floating Back button.',
  },
  {
    id: 'swapped_arrow',
    number: '03',
    name: 'The Pune Traffic Arrow',
    hint: 'Use the swapped left/right arrows in Notices.',
  },
  {
    id: 'reverse_notice',
    number: '04',
    name: 'The Last-Bench Link',
    hint: 'Reach Notice 1 on page 3 of 3.',
  },
  {
    id: 'shy_specimen',
    number: '05',
    name: 'The Shy Fifth Specimen',
    hint: 'Optional — focus it with Tab or catch it on Home.',
  },
];

export const HALL_TICKET_BACK_RULES: readonly string[] = [
  'Exam centre: Block C, Room 000. Yes, really.',
  'Arrive 4 minutes earlier than the fictional portal clock thinks it is.',
  'Shiny gradient buttons do not grant bonus marks.',
  'Attendance below 75% requires verification by a confident pigeon near the Alandi gate.',
  'Keep the diagonal SAMPLE watermark intact when saving your PNG.',
];

export function getOffsetTarget(tabLabel: ViewId): ViewId {
  const index = VIEW_ORDER.indexOf(tabLabel);
  return VIEW_ORDER[(index + 1) % VIEW_ORDER.length];
}

export function getNextView(current: ViewId): ViewId {
  const index = VIEW_ORDER.indexOf(current);
  return VIEW_ORDER[(index + 1) % VIEW_ORDER.length];
}

export function getPrevView(current: ViewId): ViewId {
  const index = VIEW_ORDER.indexOf(current);
  return VIEW_ORDER[(index - 1 + VIEW_ORDER.length) % VIEW_ORDER.length];
}
