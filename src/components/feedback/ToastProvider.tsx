// Message éphémère en bas de l'écran (action réussie, erreur)
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastTone } from './toastContext'
import './Toast.css'

interface ToastState {
  id: number
  message: string
  tone: ToastTone
  on: boolean
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timers = useRef<number[]>([])

  const show = useCallback((message: string, tone: ToastTone = 'info') => {
    timers.current.forEach(clearTimeout)
    const id = Date.now()
    setToast({ id, message, tone, on: false })
    timers.current = [
      window.setTimeout(() => setToast((t) => (t?.id === id ? { ...t, on: true } : t)), 20),
      window.setTimeout(() => setToast((t) => (t?.id === id ? { ...t, on: false } : t)), 3600),
      window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 4000),
    ]
  }, [])

  const api = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live={toast?.tone === 'error' ? 'assertive' : 'polite'} role="status">
        {toast && (
          <div
            className={['toast', toast.tone !== 'info' && `toast--${toast.tone}`, toast.on && 'is-on'].filter(Boolean).join(' ')}
          >
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
