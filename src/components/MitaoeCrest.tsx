interface MitaoeCrestProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

// Custom typographic metallic crest for the fictional BugVersity / MITAOE BUG_03 challenge.
// Deliberately NOT the official institution logo.
export function MitaoeCrest({ compact = false, size }: MitaoeCrestProps) {
  const resolvedSize = size ?? (compact ? 'sm' : 'md');

  const boxClass =
    resolvedSize === 'lg'
      ? 'h-14 w-14 rounded-xl'
      : resolvedSize === 'sm'
        ? 'h-9 w-9 rounded-lg'
        : 'h-11 w-11 rounded-lg';

  const topLetterClass =
    resolvedSize === 'lg'
      ? 'text-xl'
      : resolvedSize === 'sm'
        ? 'text-xs'
        : 'text-sm';

  const subTextClass =
    resolvedSize === 'lg'
      ? 'text-[9px] tracking-[0.22em]'
      : resolvedSize === 'sm'
        ? 'text-[7px] tracking-[0.18em]'
        : 'text-[8px] tracking-[0.2em]';

  return (
    <span
      aria-hidden="true"
      className={`metallic-crest relative inline-flex shrink-0 flex-col items-center justify-center overflow-hidden font-display font-bold leading-none select-none ${boxClass}`}
    >
      {/* Subtle diagonal metallic sheen */}
      <span
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.22)_0%,transparent_38%,transparent_68%,rgba(45,212,191,0.16)_100%)]"
      />
      <span className={`relative z-10 bg-gradient-to-b from-[#FEF3C7] via-[#FBBF24] to-[#B45309] bg-clip-text text-transparent ${topLetterClass}`}>
        M
      </span>
      <span className="relative z-10 mt-0.5 h-px w-3/5 bg-gradient-to-r from-transparent via-[#FDE68A]/70 to-transparent" />
      <span className={`relative z-10 mt-0.5 font-mono font-semibold text-[#E2E8F0] ${subTextClass}`}>
        B03
      </span>
    </span>
  );
}
