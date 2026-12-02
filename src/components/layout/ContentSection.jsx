export default function ContentSection({ id, number, title, intro, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="content-section border-t border-paper/15 bg-ink text-paper">
      <div className="section-inner mx-auto max-w-[1800px]">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.15em] text-muted"><span aria-hidden="true" className="select-none">{number} // </span>{id}</p>
        <div className="flex items-start gap-3">
          <h2 id={`${id}-heading`} tabIndex={-1} className="section-heading min-w-0 font-display text-[clamp(1.8rem,4vw,3rem)] font-bold leading-tight">{title}</h2>
          <a href={`#${id}`} aria-label={`Link to ${id} section`} className="section-permalink inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center border border-transparent font-mono text-sm text-faint transition-colors duration-150 hover:border-paper/20 hover:bg-ink-3 hover:text-paper focus-visible:border-paper/20 focus-visible:bg-ink-3 focus-visible:text-paper">#</a>
        </div>
        {intro && <p className="mt-6 max-w-[65ch] text-pretty text-sm leading-8 text-muted">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}
