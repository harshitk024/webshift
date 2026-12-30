import { useRef, useState } from 'react'
import { Lock, LogOut, ExternalLink } from 'lucide-react'
import { isLoggedIn, logout, tryLogin } from './auth'
import { adminModules } from './modules/registry'
import './admin.css'
import { useScrollMotion } from './bits'

export default function AdminApp() {
  const [authed, setAuthed] = useState(isLoggedIn())
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [activeId, setActiveId] = useState('insights')
  const active = adminModules.find((m) => m.id === activeId && m.component)
  const Active = active?.component
  const mainRef = useRef<HTMLElement>(null)
  useScrollMotion(mainRef, [authed, activeId])

  if (!authed) {
    return (
      <div className="neu-bg flex min-h-screen items-center justify-center px-4">
        <form
          className="neu w-full max-w-sm p-8"
          onSubmit={async (e) => {
            e.preventDefault()
            if (await tryLogin(password)) setAuthed(true)
            else setError('Wrong password. Try again.')
          }}
        >
          <div className="flex items-center gap-2 font-display text-xl font-bold">
            <span className="neu-sm flex h-10 w-10 items-center justify-center"><Lock size={18} className="text-brand-violet" /></span> webshift <span className="neu-muted">admin</span>
          </div>
          <label className="neu-muted mt-6 block text-sm" htmlFor="admin-password">Password</label>
          <input
            id="admin-password" type="password" autoFocus value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="neu-input mt-2 w-full px-4 py-3"
            placeholder="Enter admin password"
          />
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button className="neu-primary mt-6 w-full py-3 font-semibold">Sign in</button>
        </form>
      </div>
    )
  }

  return (
    <div className="neu-bg min-h-screen w-full max-w-[100vw] overflow-x-hidden lg:flex">
      <aside className="w-full min-w-0 p-5 lg:min-h-screen lg:w-72 lg:shrink-0 lg:p-7">
        <div className="neu px-5 py-4"><p className="font-display text-xl font-bold">webshift <span className="neu-muted">admin</span></p><p className="neu-muted text-xs">Website control panel</p></div>
        <nav className="mt-6 flex gap-2 overflow-x-auto lg:flex-col">
          {adminModules.map((m) => {
            const Icon = m.icon
            const live = m.status === 'live'
            return (
              <button
                key={m.id} disabled={!live} onClick={() => live && setActiveId(m.id)}
                className={`flex shrink-0 items-center gap-3 px-4 py-3 text-left text-sm ${
                  activeId === m.id && live ? 'neu-btn neu-btn-active font-semibold' : live ? 'neu-btn' : 'neu-inset cursor-not-allowed opacity-50'
                }`}
              >
                <Icon size={17} /> {m.label}
                {!live && <span className="neu-inset rounded-full px-2 py-0.5 text-[10px] uppercase">soon</span>}
              </button>
            )
          })}
        </nav>
        <div className="neu-muted mt-8 flex gap-4 px-2 text-sm lg:flex-col">
          <a href="/" className="flex items-center gap-2 hover:text-graphite"><ExternalLink size={15} /> View website</a>
          <button className="flex items-center gap-2 hover:text-graphite" onClick={() => { logout(); setAuthed(false) }}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>
      <main ref={mainRef} className="min-w-0 flex-1 overflow-x-hidden p-5 lg:p-10">{Active ? <Active /> : null}</main>
    </div>
  )
}
