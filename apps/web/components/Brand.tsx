import Image from "next/image";

interface BrandProps {
  compact?: boolean;
}

export function Brand({ compact = false }: BrandProps) {
  return (
    <div className="flex items-center gap-3" aria-label="Proportions">
      <Image
        src="/brand/proportions-logo.png"
        alt="Proportions"
        width={compact ? 54 : 72}
        height={compact ? 54 : 72}
        className="h-12 w-12 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] object-cover md:h-14 md:w-14"
        priority
      />
      <div>
        <div className="text-xl font-semibold tracking-[0px] text-[color:var(--text)] md:text-2xl">Proportions</div>
        {!compact ? (
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[color:var(--muted)]">
            Because everybody has a style
          </div>
        ) : null}
      </div>
    </div>
  );
}
