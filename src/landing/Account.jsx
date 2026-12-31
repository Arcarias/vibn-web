import { useEffect, useRef, useState } from 'react'

// Placeholder only: nothing is sent or saved. The backend will replace this.
const Qr = () => (
  <svg className="qr" viewBox="0 0 100 100" role="img" aria-label="Invite QR placeholder">
    {[[6, 6], [68, 6], [6, 68]].map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <rect x={x} y={y} width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
        <rect x={x + 9} y={y + 9} width="8" height="8" fill="currentColor" />
      </g>
    ))}
    <text x="50" y="54" textAnchor="middle">INVITE QR</text>
    <text x="68" y="82" textAnchor="middle">soon</text>
  </svg>
)

export default function Account({ open, user, onRegister, onSignOut, onClose }) {
  const ref = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const submit = (e) => {
    e.preventDefault()
    const data = new FormData(e.target)
    onRegister({ name: data.get('name').trim() || 'Guest', email: data.get('email') })
  }

  return (
    <dialog ref={ref} className="account" onClose={onClose} aria-labelledby="account-title">
      <button type="button" className="close" onClick={onClose} aria-label="Close">×</button>
      {user ? (
        <>
          <h2 id="account-title">{user.name}</h2>
          <p className="muted">{user.email}</p>
          <Qr />
          <p>Invite code: <b>VIBN-SAMPLE</b></p>
          <button type="button" className="button" onClick={() => setCopied(true)}>
            {copied ? 'Sample only, no link yet' : 'Copy invite link'}
          </button>
          <dl>
            <div><dt>My tickets</dt><dd>None yet</dd></div>
            <div><dt>Friends invited</dt><dd>0</dd></div>
          </dl>
          <button type="button" className="link" onClick={onSignOut}>Sign out</button>
        </>
      ) : (
        <form onSubmit={submit}>
          <h2 id="account-title">Register</h2>
          <p className="muted">Preview only. Nothing is saved.</p>
          <label>Name<input name="name" required autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label className="check"><input type="checkbox" required /> I am 18 or older</label>
          <button type="submit" className="button">Create profile</button>
        </form>
      )}
    </dialog>
  )
}
