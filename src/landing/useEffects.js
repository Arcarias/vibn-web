import { useEffect } from 'react'

// Scroll progress bar, hero scroll depth and reveal-on-scroll
export default function useEffects() {
  useEffect(() => {
    const root = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const moving = document.querySelectorAll('[data-scroll]')
    const onScroll = () => {
      // --v: 1 when a block is entering from below, 0 mid-screen, -1 leaving at the top
      moving.forEach((el) => {
        const r = el.getBoundingClientRect()
        const v = still.matches ? 0 : (r.top + r.height / 2 - innerHeight / 2) / innerHeight
        el.style.setProperty('--v', Math.max(-1, Math.min(1, v)).toFixed(3))
      })
      const max = root.scrollHeight - innerHeight
      root.style.setProperty('--p', max > 0 ? scrollY / max : 0)
      const hero = document.querySelector('.hero')
      root.style.setProperty('--s', Math.min(1, scrollY / hero.offsetHeight))
      root.classList.toggle('scrolled', scrollY > 40)
    }
    const io = new IntersectionObserver(
      (list) => list.forEach((x) => x.isIntersecting && x.target.classList.add('in')),
      { threshold: 0.15 },
    )
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      io.disconnect()
      removeEventListener('scroll', onScroll)
    }
  }, [])
}
