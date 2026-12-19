interface MitaoeCrestProps {
  compact?: boolean;
}

// Typographic monogram crest for the fictional BugVersity / MITAOE BUG_03 challenge.
// Deliberately NOT the official institution logo.
export function MitaoeCrest({ compact = false }: MitaoeCrestProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 flex-col items-center justify-center rounded-md border border-[#F59E0B]/55 bg-[#101A32] font-display font-bold leading-none text-[#FDE68A] select-none ${
        compact ? 'h-8 w-8 text-[9px] tracking-wider' : 'h-10 w-10 text-[10px] tracking-wider'
      }`}
    >
      <span className="text-[#FBBF24]">M</span>
      <span className="mt-0.5 h-px w-4 bg-[#F59E0B]/60" />
      <span className="mt-0.5 text-[7px] font-mono font-medium tracking-widest text-[#F4F6FB]">
        B03
      </span>
    </span>
  );
}
