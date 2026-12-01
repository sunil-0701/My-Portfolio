import { useState } from 'react'
import { motion } from 'framer-motion'
import { SECTIONS } from '../../config/site'
import MobileMenu from './MobileMenu'
import LocationClock from './LocationClock'

const easeOutExpo = [0.16, 1, 0.3, 1]

function NavItem({ section, isActive, onNavigate, number }) {
  const base = 'group relative inline-flex min-h-11 min-w-11 items-center font-mono text-[0.72rem] tracking-[0.12em] transition-colors duration-150'
  const mobileStyle = number ? '' : `w-full border-l-2 px-3 hover:bg-ink-3 focus-visible:bg-ink-3 ${isActive ? 'border-paper bg-ink-2' : 'border-transparent'}`
  const content = number ? (
    <>
      <span aria-hidden="true" className={`px-0.5 ${isActive ? 'bg-paper text-ink' : 'transition-colors duration-150 group-hover:bg-paper/10 group-focus-visible:bg-paper/10'}`}>{number}</span>
      <span className="sr-only">{section.label}</span>
    </>
  ) : section.label

  if (!section.ready) {
    return (
      <span
        aria-disabled="true"
        title={number ? undefined : `${section.label} — section in progress`}
        className={`${base} cursor-default text-faint`}
      >
        {content}
      </span>
    )
  }

  return (
    <a
      href={`#${section.id}`}
      onClick={(event) => {
        if (!event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) onNavigate?.()
      }}
      aria-current={isActive ? 'location' : undefined}
      title={number ? undefined : section.label}
      className={`${base} ${mobileStyle} ${isActive ? 'text-paper' : 'text-muted hover:text-paper'}`}
    >
      {content}
    </a>
  )
}

export default function NavBar({ activeLink = 'HOME', ready = true }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const isActive = (section) => section.label === activeLink.toUpperCase()

  return (
    <>
      <motion.header
        className="glass-bar absolute inset-x-0 top-0 z-[var(--z-nav)]"
        initial={{ opacity: 0, y: -26 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: -26 }}
        transition={{ duration: 0.5, delay: 0.1, ease: easeOutExpo }}
      >
        <div className="site-header mx-auto flex max-w-[1800px] items-start justify-between gap-4 px-6 py-6 sm:px-10 lg:px-20 lg:py-8">
          <div>
            <LocationClock ready={ready} />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
            className="mobile-menu-trigger fixed flex h-11 w-11 items-center justify-center border border-paper/20 bg-ink transition-[background-color,border-color,transform] duration-200 hover:border-paper/50 hover:bg-ink-3 focus-visible:border-paper/50 focus-visible:bg-ink-3 active:scale-95 aria-expanded:border-paper/50 aria-expanded:bg-ink-3 md:hidden"
          >
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span
                className={`absolute left-0 block h-px w-full bg-paper transition-transform duration-300 ease-out ${
                  menuOpen ? 'top-1.5 rotate-45' : 'top-0'
                }`}
              />
              <span
                className={`absolute left-0 block h-px w-full bg-paper transition-transform duration-300 ease-out ${
                  menuOpen ? 'top-1.5 -rotate-45' : 'top-3'
                }`}
              />
            </span>
          </button>
        </div>
      </motion.header>

      <nav
        aria-label="Primary"
        className="fixed top-[27%] left-[max(1.5rem,env(safe-area-inset-left))] z-[var(--z-nav)] hidden flex-col gap-5 border-l border-paper/20 pl-4 md:flex lg:left-[4.4%] lg:gap-7"
      >
        {SECTIONS.map((section, index) => (
          <NavItem
            key={section.id}
            section={section}
            number={String(index + 1).padStart(2, '0')}
            isActive={isActive(section)}
          />
        ))}
      </nav>

      {menuOpen && (
        <MobileMenu onClose={() => setMenuOpen(false)}>
          {SECTIONS.map((section) => (
            <div key={section.id} className="border-b border-white/[0.07] py-5">
              <div className="text-[1.05rem]">
                <NavItem
                  section={section}
                  isActive={isActive(section)}
                  onNavigate={() => setMenuOpen(false)}
                />
              </div>
            </div>
          ))}
        </MobileMenu>
      )}
    </>
  )
}
