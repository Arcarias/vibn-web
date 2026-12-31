import { useCallback, useEffect, useRef, useState } from 'react'

export const BPM = 120
const STEP = 60 / BPM / 2 // eighth note
const BASS = [55, 55, 65.4, 49] // one root note per bar

const wasMuted = () => {
  try {
    return localStorage.getItem('vibn-muted') === '1'
  } catch {
    return false
  }
}

// A small house loop made with Web Audio, so there is no music file to license.
// It starts with the page. Browsers hold the sound until the visitor's first tap or key press.
export default function useBeat() {
  const [muted, setMuted] = useState(wasMuted)
  const [running, setRunning] = useState(false)
  const audio = useRef(null)

  useEffect(() => {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const out = ctx.createGain()
    out.gain.value = wasMuted() ? 0 : 0.5
    out.connect(ctx.destination)

    const noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    const tone = (t, type, from, to, level, length) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = type
      o.frequency.setValueAtTime(from, t)
      o.frequency.exponentialRampToValueAtTime(to, t + length)
      g.gain.setValueAtTime(level, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + length)
      o.connect(g).connect(out)
      o.start(t)
      o.stop(t + length)
    }
    const hat = (t) => {
      const s = ctx.createBufferSource()
      const f = ctx.createBiquadFilter()
      const g = ctx.createGain()
      s.buffer = noise
      f.type = 'highpass'
      f.frequency.value = 7000
      g.gain.setValueAtTime(0.25, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06)
      s.connect(f).connect(g).connect(out)
      s.start(t)
    }

    const origin = ctx.currentTime + 0.08
    let step = 0
    const schedule = () => {
      while (origin + step * STEP < ctx.currentTime + 0.15) {
        const t = origin + step * STEP
        if (step % 2 === 0) tone(t, 'sine', 140, 45, 0.9, 0.22) // kick
        else {
          hat(t)
          tone(t, 'triangle', BASS[Math.floor(step / 8) % 4], BASS[Math.floor(step / 8) % 4], 0.45, 0.2)
        }
        step++
      }
    }
    schedule()
    const timer = setInterval(schedule, 40)
    audio.current = { ctx, out, origin }

    const update = () => setRunning(ctx.state === 'running')
    ctx.addEventListener('statechange', update)
    update()

    const events = ['pointerup', 'touchend', 'click', 'keydown']
    const unlock = (e) => {
      // the sound button handles its own tap
      if (!e.target.closest?.('.sound-toggle') && ctx.state !== 'running') ctx.resume()
    }
    events.forEach((name) => document.addEventListener(name, unlock))
    const onHide = () => (document.hidden ? ctx.suspend() : ctx.resume())
    document.addEventListener('visibilitychange', onHide)
    ctx.resume()

    return () => {
      events.forEach((name) => document.removeEventListener(name, unlock))
      document.removeEventListener('visibilitychange', onHide)
      ctx.removeEventListener('statechange', update)
      clearInterval(timer)
      ctx.close()
      audio.current = null
    }
  }, [])

  const toggle = () => {
    const a = audio.current
    if (!a) return
    // Before the first tap nothing is audible yet, so this button turns sound on
    const next = running ? !muted : false
    a.ctx.resume()
    a.out.gain.setTargetAtTime(next ? 0 : 0.5, a.ctx.currentTime, 0.03)
    setMuted(next)
    try {
      localStorage.setItem('vibn-muted', next ? '1' : '0')
    } catch {}
  }

  // Seconds into the beat. The scene keeps dancing while silent.
  const clock = useCallback(() => {
    const a = audio.current
    return a && a.ctx.state === 'running' ? Math.max(0, a.ctx.currentTime - a.origin) : performance.now() / 1000
  }, [])

  const label = muted ? 'Unmute' : running ? 'Mute' : 'Tap for sound'
  return { playing: running && !muted, label, toggle, clock }
}
