interface BrandProps {
  compact?: boolean;
}

export function Brand({ compact = false }: BrandProps) {
  return (
    <div className="flex items-center gap-3" aria-label="Proportions">
      <div className="grid h-12 w-12 place-items-center rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] md:h-14 md:w-14">
        <div className="relative h-8 w-8">
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-[color:var(--accent)]" />
          <span className="absolute left-1/2 top-3 h-4 w-px -translate-x-1/2 bg-[color:var(--accent)]" />
          <span className="absolute left-1 top-4 h-px w-6 bg-[color:var(--accent)]" />
          <span className="absolute bottom-0 left-2 h-px w-5 rotate-45 bg-[color:var(--accent)]" />
          <span className="absolute bottom-0 right-2 h-px w-5 -rotate-45 bg-[color:var(--accent)]" />
        </div>
      </div>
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
