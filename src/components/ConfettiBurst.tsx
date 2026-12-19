import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { usePortalStore } from '../store/usePortalStore';

const COLORS = ['#FBBF24', '#F59E0B', '#FDE68A', '#60A5FA', '#F4F6FB', '#F97316'];

export function ConfettiBurst() {
  const confettiKey = usePortalStore((state) => state.confettiKey);
  const clearConfetti = usePortalStore((state) => state.clearConfetti);

  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, index) => {
        const left = ((index * 23.7) % 94) + 3;
        const drift = ((index % 7) - 3) * 34;
        const duration = 1.65 + (index % 5) * 0.16;
        const delay = (index % 6) * 0.05;
        const rotate = index % 2 === 0 ? 320 : -340;
        const size = 7 + (index % 4) * 3;
        return {
          id: index,
          left,
          drift,
          duration,
          delay,
          rotate,
          size,
          color: COLORS[index % COLORS.length],
        };
      }),
    [confettiKey],
  );

  useEffect(() => {
    if (!confettiKey) return;
    const timer = window.setTimeout(() => {
      clearConfetti();
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [confettiKey, clearConfetti]);

  if (!confettiKey) return null;

  return (
    <div
      key={confettiKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {pieces.map((piece) => (
        <motion.span
          key={piece.id}
          initial={{ y: -24, x: 0, opacity: 1, rotate: 0 }}
          animate={{
            y: '105vh',
            x: piece.drift,
            opacity: [1, 1, 0],
            rotate: piece.rotate,
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.size * 0.65,
            backgroundColor: piece.color,
          }}
          className="absolute top-0 rounded-[2px]"
        />
      ))}
    </div>
  );
}
