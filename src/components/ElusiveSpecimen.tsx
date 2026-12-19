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
    addToast(
      'The Bug That Knew Too Much — You chased a decorative element across an entire campus portal. Respect.',
      'achievement',
    );
  };

  return (
    <div className="glass-surface flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <p className="font-mono text-xs font-medium text-[#2DD4BF]">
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
          className={`min-h-[42px] whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            isCollected
              ? 'border-[#2DD4BF]/55 bg-[#14B8A6]/20 text-[#99F6E4]'
              : isFocused
                ? 'border-[#FBBF24] bg-[#1A294D] text-[#FFFFFF]'
                : 'border-white/20 bg-[#111C38] text-[#FDE68A] hover:border-[#FBBF24]'
          }`}
        >
          {isCollected ? 'The Bug That Knew Too Much' : 'Catch Specimen #05'}
        </motion.button>
      </div>
    </div>
  );
}
