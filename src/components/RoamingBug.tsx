import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bug } from 'lucide-react';
import { usePortalStore } from '../store/usePortalStore';

// Three safe corners/zones mirroring HUD, footer, and notice folder area
const ROAM_ZONES: ReadonlyArray<{ label: string; className: string }> = [
  { label: 'HUD', className: 'top-[104px] right-4 sm:right-8' },
  { label: 'Footer', className: 'bottom-[74px] left-1/2 -translate-x-1/2' },
  { label: 'Notice Folder', className: 'top-[46%] left-4 sm:left-8' },
];

export function RoamingBug() {
  const foundSpecimens = usePortalStore((state) => state.foundSpecimens);
  const collectSpecimen = usePortalStore((state) => state.collectSpecimen);
  const addToast = usePortalStore((state) => state.addToast);

  const [zoneIndex, setZoneIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  const alreadyCaught = foundSpecimens.includes('shy_specimen');
  const shouldAppear = foundSpecimens.length >= 3 && !alreadyCaught;

  useEffect(() => {
    if (!shouldAppear || isFocused) return;
    const interval = window.setInterval(() => {
      setZoneIndex((prev) => (prev + 1) % ROAM_ZONES.length);
    }, 5200);
    return () => window.clearInterval(interval);
  }, [shouldAppear, isFocused]);

  if (!shouldAppear) return null;

  const zone = ROAM_ZONES[zoneIndex];

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse' && !isFocused) {
          setZoneIndex((prev) => (prev + 1) % ROAM_ZONES.length);
        }
      }}
      onClick={() => {
        collectSpecimen('shy_specimen');
        addToast(
          'The Bug That Knew Too Much — You chased a decorative element across an entire campus portal. Respect.',
          'achievement',
        );
      }}
      aria-label={`Catch the elusive glowing fifth bug near ${zone.label}`}
      title="The Bug That Knew Too Much (holds still on keyboard focus)"
      className={`fixed z-30 inline-flex items-center gap-1.5 rounded-full border border-[#2DD4BF]/70 bg-[#062629]/92 px-3 py-1.5 text-[11px] font-semibold text-[#99F6E4] shadow-[0_0_20px_-2px_rgba(45,212,191,0.65)] backdrop-blur-md transition-all duration-300 hover:border-[#FBBF24] hover:text-[#FDE68A] cursor-pointer ${zone.className}`}
    >
      <Bug className="h-3.5 w-3.5" aria-hidden="true" />
      <span>5th Bug</span>
    </motion.button>
  );
}
