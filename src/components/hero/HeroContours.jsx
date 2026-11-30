import { useEffect, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

const WIDTH = 520
const HEIGHT = 88
const ROW_GAP = 4.5

function contourPath(row, time, pointer, energy) {
  const points = []
  for (let x = 0; x <= WIDTH; x += 8) {
    const edge = Math.sin((x / WIDTH) * Math.PI)
    const flow = Math.sin(x * 0.009 + time * 0.00022 + row * 0.14) * 11
    const proximity = Math.exp(-Math.pow((x - pointer.x) / 90, 2))
    const bend = ((pointer.y - 44) * 0.28 + Math.sin(row * 0.7 + time * 0.001) * 3) * proximity * energy
    const y = 44 + (row - 3) * ROW_GAP + (flow + bend) * edge
    points.push(`${x === 0 ? 'M' : 'L'}${x},${y.toFixed(2)}`)
  }
  return points.join(' ')
}

const restingPointer = { x: WIDTH / 2, y: 44, active: false }

// Full-bleed contour lines that run across the hero behind the portrait.
export default function HeroContours({ ready = true, active = true }) {
  const containerRef = useRef(null)
  const pathsRef = useRef([])
  const pointerRef = useRef({ ...restingPointer })
  const energyRef = useRef(0)
  const elapsedRef = useRef(0)
  const reduceMotion = useReducedMotion()
  const inView = useInView(containerRef)

  useEffect(() => {
    if (reduceMotion) {
      pointerRef.current = { ...restingPointer }
      energyRef.current = 0
      pathsRef.current.forEach((path, row) => {
        path?.setAttribute('d', contourPath(row, 0, restingPointer, 0))
      })
      return
    }
    if (!active || !inView) return
    let frame
    let previous = performance.now()
    let lastDraw = 0

    const animate = (now) => {
      elapsedRef.current += Math.min(now - previous, 64)
      previous = now
      if (now - lastDraw >= 1000 / 30) {
        const pointer = pointerRef.current
        energyRef.current += ((pointer.active ? 1 : 0) - energyRef.current) * 0.1
        pathsRef.current.forEach((path, row) => {
          path.setAttribute('d', contourPath(row, elapsedRef.current, pointer, energyRef.current))
        })
        lastDraw = now
      }
      frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [active, reduceMotion, inView])

  // The layer sits behind the content, so follow the pointer at window level.
  useEffect(() => {
    if (reduceMotion) return
    const follow = (event) => {
      if (event.pointerType === 'touch') return
      const bounds = containerRef.current?.getBoundingClientRect()
      if (!bounds || !bounds.width || !bounds.height) return
      const inside = event.clientX >= bounds.left && event.clientX <= bounds.right &&
        event.clientY >= bounds.top && event.clientY <= bounds.bottom
      pointerRef.current = {
        x: ((event.clientX - bounds.left) / bounds.width) * WIDTH,
        y: ((event.clientY - bounds.top) / bounds.height) * HEIGHT,
        active: inside,
      }
    }
    const release = () => { pointerRef.current.active = false }
    window.addEventListener('pointermove', follow, { passive: true })
    document.documentElement.addEventListener('pointerleave', release)
    return () => {
      window.removeEventListener('pointermove', follow)
      document.documentElement.removeEventListener('pointerleave', release)
    }
  }, [reduceMotion])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`hero-contours pointer-events-none [contain:layout_paint] absolute inset-x-0 top-[38%] h-[clamp(12rem,34vh,22rem)] text-paper transition-opacity duration-[1400ms] ease-out ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="h-full w-full" fill="none">
        {Array.from({ length: 7 }, (_, row) => (
          <path
            key={row}
            ref={(element) => { pathsRef.current[row] = element }}
            d={contourPath(row, 0, restingPointer, 0)}
            stroke="currentColor"
            strokeWidth="0.75"
            strokeOpacity={0.4 - Math.abs(row - 3) * 0.09}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  )
}
