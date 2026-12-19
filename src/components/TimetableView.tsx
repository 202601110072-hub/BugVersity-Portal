import { motion } from 'framer-motion';
import {
  SAMPLE_STUDENT,
  SAMPLE_TIMETABLE,
  TIMETABLE_DAYS,
  type TimetableSlot,
} from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';

export function TimetableView() {
  const triggerFakePill = usePortalStore((state) => state.triggerFakePill);
  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const addToast = usePortalStore((state) => state.addToast);

  const handleSlotClick = (day: string, time: string, slot: TimetableSlot) => {
    addToast(
      `${day} ${time} · ${slot.code} in ${slot.room} (${slot.instructor}) — ${slot.note}`,
      'info',
    );
  };

  const handleFreeSlotClick = (day: string, time: string) => {
    addToast(
      `${day} ${time} · Free period. Recommended activity: find the real links.`,
      'info',
    );
  };

  return (
    <motion.section
      key="timetable-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      {/* Header row with shiny fake pill and one honest underlined link */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#FBBF24]">
            {SAMPLE_STUDENT.semester} · {SAMPLE_STUDENT.rollNumber} · SAMPLE
          </p>
          <h1 className="font-display text-3xl font-bold text-[#F4F6FB] sm:text-4xl">
            Weekly Timetable
          </h1>
          <p className="max-w-2xl text-sm text-[#A7B6D4]">
            A static fictional schedule for BugVersity. Select any class slot to view room details
            and instructor notes.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => triggerFakePill('Export PDF')}
            className="shiny-fake-pill inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Export PDF
          </button>

          <button
            type="button"
            onClick={() =>
              navigateDirect('notices', 'Opened Notices for schedule updates.')
            }
            className="whitespace-nowrap text-sm font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white hover:decoration-[#FBBF24] cursor-pointer"
          >
            See updates in Notices
          </button>
        </div>
      </div>

      {/* Responsive weekly grid */}
      <div className="campus-card overflow-hidden rounded-2xl border border-[#1E2E54] bg-[#101A32]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#1E2E54] bg-[#0E172E]">
                <th
                  scope="col"
                  className="w-36 px-5 py-4 font-mono text-xs font-medium text-[#9FB0CF]"
                >
                  Time (IST)
                </th>
                {TIMETABLE_DAYS.map((day) => (
                  <th
                    key={day}
                    scope="col"
                    className="px-4 py-4 font-display text-sm font-semibold text-[#F4F6FB]"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2E54]/80">
              {SAMPLE_TIMETABLE.map((row) => (
                <tr key={row.time} className="align-top">
                  <th
                    scope="row"
                    className="px-5 py-4 font-mono text-xs font-medium tabular-nums text-[#FDE68A] whitespace-nowrap"
                  >
                    {row.time}
                  </th>
                  {TIMETABLE_DAYS.map((day) => {
                    const slot = row.days[day];
                    if (!slot) {
                      return (
                        <td key={day} className="p-2.5">
                          <button
                            type="button"
                            onClick={() => handleFreeSlotClick(day, row.time)}
                            className="flex h-full min-h-[100px] w-full flex-col justify-center rounded-lg border border-dashed border-[#1E2E54] bg-[#0B1224]/50 p-3 text-left transition-colors hover:border-[#2C4070] hover:bg-[#0B1224] cursor-pointer"
                          >
                            <span className="text-xs font-medium text-[#7D91B8]">
                              Free slot
                            </span>
                          </button>
                        </td>
                      );
                    }

                    return (
                      <td key={day} className="p-2.5">
                        <button
                          type="button"
                          onClick={() => handleSlotClick(day, row.time, slot)}
                          className="group flex h-full min-h-[100px] w-full flex-col justify-between gap-2.5 rounded-lg border border-[#1E2E54] bg-[#15213F] p-3.5 text-left transition-colors duration-150 hover:border-[#F59E0B]/55 hover:bg-[#19284B] cursor-pointer"
                        >
                          <div className="space-y-1">
                            <span className="block font-mono text-[11px] font-medium tabular-nums text-[#FBBF24]">
                              {slot.code}
                            </span>
                            <span className="block text-sm font-semibold leading-snug text-[#F4F6FB] group-hover:text-[#FEF3C7]">
                              {slot.subject}
                            </span>
                          </div>
                          <div className="text-xs text-[#A7B6D4]">
                            <span>{slot.room}</span>
                          </div>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subtle footer note */}
      <div className="flex flex-col gap-2 border-t border-[#1E2E54] pt-5 text-xs text-[#8DA2C8] sm:flex-row sm:items-center sm:justify-between">
        <p>All courses, rooms, and instructors shown above are fictional SAMPLE entries.</p>
        <p className="font-mono tabular-nums">
          {TIMETABLE_DAYS.length} days · {SAMPLE_TIMETABLE.length} blocks ·{' '}
          {SAMPLE_TIMETABLE.reduce(
            (sum, row) =>
              sum + TIMETABLE_DAYS.filter((day) => row.days[day] !== null).length,
            0,
          )}{' '}
          scheduled classes
        </p>
      </div>
    </motion.section>
  );
}
