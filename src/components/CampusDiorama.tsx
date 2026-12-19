import { useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

const DIORAMA_URL = '/src/assets/images/mitaoe_isometric_diorama_1797667213715.jpg';

const AMBIENT_PARTICLES = [
  { left: '12%', top: '76%', size: 3, delay: '0s', duration: '9.5s', color: '#FDE68A' },
  { left: '24%', top: '62%', size: 2, delay: '1.8s', duration: '11s', color: '#2DD4BF' },
  { left: '38%', top: '80%', size: 3, delay: '3.2s', duration: '8.5s', color: '#FBBF24' },
  { left: '54%', top: '70%', size: 2, delay: '0.9s', duration: '10.2s', color: '#FDE68A' },
  { left: '68%', top: '78%', size: 3, delay: '4.1s', duration: '9s', color: '#2DD4BF' },
  { left: '82%', top: '64%', size: 2, delay: '2.4s', duration: '11.4s', color: '#FBBF24' },
  { left: '89%', top: '82%', size: 2.5, delay: '5.2s', duration: '8.8s', color: '#FDE68A' },
] as const;

interface CampusDioramaProps {
  driftLevel: 0 | 1 | 2 | 3;
}

export function CampusDiorama({ driftLevel }: CampusDioramaProps) {
  const [imageError, setImageError] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 20, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 20, mass: 0.5 });

  // Layered parallax transforms (compositor-only, zero React re-renders)
  const bgShiftX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const bgShiftY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const mainShiftX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const mainShiftY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);
  const mainRotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const mainRotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const fgShiftX = useTransform(smoothX, [-0.5, 0.5], [-28, 28]);
  const fgShiftY = useTransform(smoothY, [-0.5, 0.5], [-20, 20]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[290px] w-full items-center justify-center overflow-hidden rounded-2xl sm:min-h-[360px] lg:min-h-[420px]"
    >
      {/* Back layer: Warm saffron spotlight + soft teal depth halo */}
      <motion.div
        aria-hidden="true"
        style={{ x: bgShiftX, y: bgShiftY }}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className={`absolute left-1/2 top-1/2 h-[78%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700 ${
            driftLevel >= 3
              ? 'bg-[radial-gradient(circle,rgba(217,119,6,0.34)_0%,rgba(190,18,60,0.16)_45%,transparent_72%)]'
              : 'bg-[radial-gradient(circle,rgba(245,158,11,0.34)_0%,rgba(20,184,166,0.15)_48%,transparent_74%)]'
          }`}
        />
      </motion.div>

      {/* Main floating isometric campus diorama */}
      <motion.div
        style={{
          x: mainShiftX,
          y: mainShiftY,
          rotateX: mainRotateX,
          rotateY: mainRotateY,
          transformPerspective: 1000,
        }}
        className="relative z-10 w-full max-w-[660px]"
      >
        <div className="diorama-float relative">
          {!imageError ? (
            <img
              src={DIORAMA_URL}
              alt="Low-poly isometric night diorama of the fictional MITAOE After Hours campus featuring academic blocks, a central dome, courtyard trees, walkways, and a glowing teal Indrayani-inspired ribbon"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className={`diorama-mask h-auto w-full object-contain transition-all duration-700 select-none ${
                driftLevel >= 3
                  ? 'scale-[1.03] saturate-90 contrast-105'
                  : driftLevel >= 2
                    ? 'scale-[1.015]'
                    : ''
              }`}
            />
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto flex aspect-[16/9] w-full items-center justify-center rounded-2xl border border-[#2DD4BF]/25 bg-[radial-gradient(circle_at_50%_45%,rgba(245,158,11,0.28),transparent_58%),linear-gradient(160deg,#0C1329_0%,#111C38_55%,#062629_100%)]"
            >
              <span className="font-display text-lg font-semibold text-[#FDE68A]">
                MITAOE After Hours · Campus Model
              </span>
            </div>
          )}

          {/* Soft teal Indrayani reflection shimmer underneath the floating island */}
          <div
            aria-hidden="true"
            className="pointer-events-none mx-auto -mt-8 h-12 w-3/5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(45,212,191,0.28)_0%,rgba(245,158,11,0.12)_45%,transparent_75%)] blur-2xl"
          />
        </div>
      </motion.div>

      {/* Foreground parallax layer: drifting ambient particles */}
      <motion.div
        aria-hidden="true"
        style={{ x: fgShiftX, y: fgShiftY }}
        className="pointer-events-none absolute inset-0 z-20"
      >
        {AMBIENT_PARTICLES.map((particle) => (
          <span
            key={`${particle.left}-${particle.top}`}
            style={{
              left: particle.left,
              top: particle.top,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              boxShadow: `0 0 10px ${particle.color}`,
            }}
            className="campus-particle absolute rounded-full opacity-0"
          />
        ))}
      </motion.div>
    </div>
  );
}
