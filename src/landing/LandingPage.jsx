import { useCallback, useEffect, useState } from 'react'
import { links, events, logo, ticker, pastEvents } from './data.js'
import useEffects from './useEffects.js'
import useBeat from './useBeat.js'
import Stage from './Stage.jsx'
import Account from './Account.jsx'
import './styles.css'

const Ext = ({ href, className, children }) => (
  <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>
)

const Spark = ({ className }) => (
  <svg className={`spark ${className}`} viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 0C55 30 70 45 100 50C70 55 55 70 50 100C45 70 30 55 0 50C30 45 45 30 50 0Z" />
  </svg>
)

const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six']

function Countdown({ date }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [])
  const left = Math.floor((new Date(date) - Date.now()) / 1000)
  if (!(left > 0)) return null
  const d = Math.floor(left / 86400)
  const h = Math.floor(left / 3600) % 24
  const m = Math.floor(left / 60) % 60
  return <p className="countdown">{d}d {h}h {m}m {left % 60}s to go</p>
}

// Loading screen: three glasses fill, then the page opens. A tap skips it.
function Loader({ onDone }) {
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const quick = matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = setTimeout(() => setLeaving(true), quick ? 300 : 2100)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (!leaving) return
    const id = setTimeout(onDone, 500)
    return () => clearTimeout(id)
  }, [leaving, onDone])

  return (
    <div className={leaving ? 'loader leaving' : 'loader'} role="status" aria-label="Loading VibN" onClick={() => setLeaving(true)}>
      <div className="loader-glasses" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 40 60" className="glass" style={{ '--i': i }}>
            <path className="drink" d="M7 16H33L29.5 55H10.5Z" />
            <path className="rim" d="M4 4H36L31 57H9Z" />
          </svg>
        ))}
      </div>
      <img className="loader-logo" src={logo} alt="" />
      <p aria-hidden="true">Pouring your night</p>
    </div>
  )
}

export default function App() {
  useEffects()
  const { playing, label, toggle, clock } = useBeat()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [account, setAccount] = useState(false)
  const done = useCallback(() => setLoading(false), [])

  return (
    <div id="landing-root">
    <div className={`site${playing ? ' playing' : ''}${loading ? ' loading' : ''}`}>
      {loading && <Loader onDone={done} />}
      <div className="progress" aria-hidden="true" />
      <button type="button" className="sound-toggle" onClick={toggle}>
        <span className="eq" aria-hidden="true"><i /><i /><i /></span>
        {label}
      </button>
      <nav className="site-nav">
        <a className="brand" href="#top">{logo ? <img src={logo} alt="VibN" /> : 'VibN'}</a>
        <div>
          <a href="#events">Events</a>
          <a href="#connect">Connect</a>
          <Ext href={links.instagram}>Instagram ↗</Ext>
          <button type="button" className="nav-register" onClick={() => setAccount(true)}>{user ? 'Profile' : 'Register'}</button>
        </div>
      </nav>

      <Account
        open={account}
        user={user}
        onRegister={setUser}
        onSignOut={() => setUser(null)}
        onClose={() => setAccount(false)}
      />

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="rays" aria-hidden="true" />
          <Stage clock={clock} />
          <div className="hero-content">
            <div className="sticker">
              <div className="beat">
                <h1 id="hero-title"><img src={logo} alt="VibN" width="1100" height="652" /></h1>
                <Spark className="s1" />
                <Spark className="s2" />
                <Spark className="s3" />
              </div>
            </div>
            <p className="tag">Nightlife Events <em>&amp;</em> Marketing</p>
            <p className="sub">Good music, good energy, see you out there in Manila.</p>
            <div className="actions">
              <button type="button" className="button pink" onClick={() => setAccount(true)}>{user ? 'My profile' : 'Register'}</button>
              <a className="button" href="#events">Find your next night ↓</a>
              <Ext className="button ghost" href={links.instagram}>Follow @vibn.mnl ↗</Ext>
            </div>
          </div>
          <a className="scroll-cue" href="#words">Scroll<span aria-hidden="true" /></a>
        </section>

        <div className="ticker" aria-hidden="true">
          <div>
            {[0, 1].map((copy) => (
              <span key={copy}>{[...ticker, ...ticker].map((w, i) => <b key={i}>{w}<i>✦</i></b>)}</span>
            ))}
          </div>
        </div>

        <section id="words" className="words" data-scroll aria-label="Your people. Your city. Your night.">
          {['people', 'city', 'night'].map((word, i) => (
            <p key={word} className={`line line-${i} reveal`} aria-hidden="true">
              <em>your</em> <strong>{word}</strong>
              {i === 2 && <Spark className="s4" />}
            </p>
          ))}
        </section>

        <section id="events" className="events">
          <div data-scroll><h2 className="title reveal"><em>upcoming</em> <strong>Nights</strong></h2></div>
          {events.map((event, i) => (
            <article className="event reveal" data-scroll key={event.name}>
              <div className="numeral" aria-hidden="true">
                <svg viewBox="0 -34 200 254">
                  <defs>
                    <pattern id={`word-${i}`} width="66" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)">
                      <rect width="66" height="26" />
                      <text x="2" y="22">{(NUMBER_WORDS[i] || 'VibN').toUpperCase()}</text>
                    </pattern>
                  </defs>
                  <text className="big" x="100" y="205" textAnchor="middle" fill={`url(#word-${i})`}>{i + 1}</text>
                </svg>
                <span>{NUMBER_WORDS[i]}</span>
              </div>
              <div className="info">
                <h3>{event.name}</h3>
                <p>{event.info}</p>
                <Countdown date={event.date} />
                <Ext className="button" href={links.reserve}>Reserve a table ↗</Ext>
              </div>
            </article>
          ))}
          <p className="hint">More nights are on the way. Follow @vibn.mnl for updates.</p>
        </section>

        <section className="past" aria-labelledby="past-title">
          <div data-scroll><h2 id="past-title" className="title reveal"><em>past</em> <strong>Events</strong></h2></div>
          <div className="past-grid">
            {pastEvents.map((event) => (
              <article className="past-card reveal" key={event.name}>
                <div className="photo">
                  {event.photo ? <img src={event.photo} alt={event.name} /> : <span>Photo soon</span>}
                </div>
                <h3>{event.name}</h3>
                <p>{event.date}</p>
                <p><b>{event.guests}</b> guests</p>
              </article>
            ))}
          </div>
        </section>

        <section id="connect" className="connect">
          <div data-scroll><h2 className="title reveal"><em>stay</em> <strong>Connected</strong></h2></div>
          <div className="circles reveal" data-scroll>
            <Ext className="circle cream" href={links.instagram}>
              <em>follow us</em>
              <strong>Instagram</strong>
              <span>@vibn.mnl ↗</span>
            </Ext>
            <Ext className="circle pink" href={links.join}>
              <em>work with us</em>
              <strong>Join the team</strong>
              <span>Apply now ↗</span>
            </Ext>
          </div>
        </section>
      </main>

      <footer>
        <span className="brand"><img src={logo} alt="VibN" /></span>
        <span>© VibN Manila · Catch the vibe.</span>
        <a href="#top">Back to top ↑</a>
        <a href="?admin#events">Admin</a>
      </footer>
    </div>
    </div>
  )
}
