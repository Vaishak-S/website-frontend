import { createContext, useCallback, useContext, useState, type FormEvent, type ReactNode } from 'react'
import { api } from '../lib/api'

interface Ctx {
  open: (buildCode?: string) => void
}
const EnquireCtx = createContext<Ctx>({ open: () => {} })
export const useEnquire = () => useContext(EnquireCtx)

export function EnquireProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; build?: string }>({ open: false })
  const open = useCallback((build?: string) => setState({ open: true, build }), [])
  return (
    <EnquireCtx.Provider value={{ open }}>
      {children}
      {state.open && <EnquireModal buildCode={state.build} onClose={() => setState({ open: false })} />}
    </EnquireCtx.Provider>
  )
}

function EnquireModal({ buildCode, onClose }: { buildCode?: string; onClose: () => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (buildCode) fd.build_code = buildCode
    setStatus('sending')
    setError(null)
    try {
      const r = await api.enquire(fd)
      setMsg(r.message)
      setStatus('done')
    } catch (err) {
      setError((err as Error).message)
      setStatus('idle')
    }
  }

  const field = 'w-full border border-black/20 px-4 py-3 text-sm focus:outline-none focus:border-coal'
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal onClick={onClose}>
      <div className="bg-white w-full max-w-lg p-8 relative fade-up" onClick={(e) => e.stopPropagation()}>
        <button className="absolute right-4 top-3 text-2xl" onClick={onClose} aria-label="Close">×</button>
        <h2 className="h-display text-3xl mb-1">Enquire Now</h2>
        <p className="text-sm text-ink/70 mb-6">
          Daytona 660{buildCode && <> · build <strong>{buildCode}</strong></>}
        </p>
        {status === 'done' ? (
          <div className="py-8 text-center">
            <p className="h-display text-2xl text-brand mb-2">Thank you</p>
            <p>{msg}</p>
            <button className="btn-dark mt-6" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input name="name" required minLength={2} placeholder="Full name*" className={field} />
            <input name="email" required type="email" placeholder="Email*" className={field} />
            <input name="phone" required placeholder="Mobile number*" className={field} />
            <input name="city" required placeholder="City*" className={field} />
            <textarea name="message" rows={3} placeholder="Message (optional)" className={field} />
            {error && <p className="text-brand text-sm">{error}</p>}
            <button className="btn-red w-full" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Submit'}
            </button>
            <p className="text-[11px] text-ink/50">Demo form: enquiries are saved to the local SQLite database only.</p>
          </form>
        )}
      </div>
    </div>
  )
}
