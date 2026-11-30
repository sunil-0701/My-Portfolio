import HeroContours from './HeroContours'

export default function HeroBackground({ ready = true, active = true }) {
  return (
    <div
      aria-hidden="true"
      className="technical-surface pointer-events-none absolute inset-0 z-[var(--z-behind)] overflow-hidden bg-ink"
    >
      <div className="absolute inset-x-0 top-[22%] h-px bg-paper/[0.025]" />
      <div className="absolute inset-x-0 bottom-[18%] h-px bg-paper/[0.025]" />
      <HeroContours ready={ready} active={active} />
    </div>
  )
}
