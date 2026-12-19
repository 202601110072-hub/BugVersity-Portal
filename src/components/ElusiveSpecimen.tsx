import { useState } from 'react';
import { motion } from 'framer-motion';
import { usePortalStore } from '../store/usePortalStore';

// Safe bounded horizontal offsets inside the container
const HOP_POSITIONS = [0, 44, -24, 22] as const;

export function ElusiveSpecimen() {
  const [hopIndex, setHopIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  const foundSpecimens = usePortalStore((state) => state.foundSpecimens);
  const collectSpecimen = usePortalStore((state) => state.collectSpecimen);
  const addToast = usePortalStore((state) => state.addToast);

  const isCollected = foundSpecimens.includes('shy_specimen');

  const handleMouseEnter = () => {
    // Strictly never moves while focused or once collected
    if (isFocused || isCollected) return;
    setHopIndex((prev) => (prev + 1) % HOP_POSITIONS.length);
  };

  const handleCollect = () => {
    if (isCollected) {
      addToast('Specimen #05 is already safely logged in your Bug Journal.', 'info');
      return;
    }
    collectSpecimen('shy_specimen');
    addToast('Captured Specimen #05: The Shy Fifth Specimen.', 'achievement');
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#1E2E54] bg-[#0E172E] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#FBBF24]">
          Optional Field Note · Specimen 05 of 05
        </p>
        <p className="text-sm text-[#CBD5E1]">
          The Shy Fifth Specimen scurries away from mouse pointers, but holds perfectly still for
          keyboard focus (Tab + Enter).
        </p>
      </div>

      <div className="flex min-h-[48px] shrink-0 items-center justify-start sm:min-w-[230px] sm:justify-end">
        <motion.button
          type="button"
          animate={{ x: isFocused || isCollected ? 0 : HOP_POSITIONS[hopIndex] }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') {
              handleMouseEnter();
            }
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onClick={handleCollect}
          className={`min-h-[42px] whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            isCollected
              ? 'border-[#FBBF24]/50 bg-[#F59E0B]/16 text-[#FDE68A]'
              : isFocused
                ? 'border-[#FBBF24] bg-[#1A294D] text-[#FFFFFF]'
                : 'border-[#2C4070] bg-[#15213F] text-[#FDE68A] hover:border-[#F59E0B]'
          }`}
        >
          {isCollected ? 'Specimen #05 Logged' : 'Catch Specimen #05'}
        </motion.button>
      </div>
    </div>
  );
}
