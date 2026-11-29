import { useEffect, useState } from 'react'
import { SITE } from '../../config/site'
import usePageVisible from '../../hooks/usePageVisible'

const cities = ['Bengaluru', 'Coimbatore', 'Bangalore', 'Bengaluru']
// Width of each city in the monospace face, including its letter-spacing.
const cityWidths = Object.fromEntries(
  cities.map((city, index) => [`--city-width-${index}`, `calc(${city.length} * (1ch + 0.12em))`]),
)
const clock =new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export default function LocationClock({ ready = true }) {
  const [now, setNow] = useState(() => new Date())
  const pageVisible = usePageVisible()

  useEffect(() => {
    if (!ready || !pageVisible) return
    const tick = () => setNow(new Date())
    const refresh = setTimeout(tick, 0)
    const interval = setInterval(tick, 1000)
    return () => {
      clearTimeout(refresh)
      clearInterval(interval)
    }
  }, [ready, pageVisible])

  return (
    <div
      data-active={ready && pageVisible}
      className="location-status mt-1 hidden items-center gap-2 border-b border-paper/20 pb-3 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint sm:flex"
    >
      <span className="sr-only">{SITE.location}</span>
      <span aria-hidden="true" className="inline-flex shrink-0 items-center">
        {/* The monospace window resizes to each city, so ", IN" stays attached to the name. */}
        <span className="location-window block h-[1.5em] overflow-hidden" style={cityWidths}>
          <span className="location-track flex flex-col">
            {cities.map((city, index) => (
              <span key={`${city}-${index}`} className="block h-[1.5em] shrink-0 whitespace-nowrap leading-[1.5]">
                {city}
              </span>
            ))}
          </span>
        </span>
        <span className="whitespace-nowrap">, IN</span>
      </span>
      <time dateTime={now.toISOString()} className="tabular whitespace-nowrap" aria-label={`Current time in India: ${clock.format(now)} IST`}>
        {clock.format(now)} IST
      </time>
    </div>
  )
}
