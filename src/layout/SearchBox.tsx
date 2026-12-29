// Recherche rapide d'un transfert (référence, nom, téléphone) ; touche « / » pour y aller
// to : page de résultats (back-office par défaut, demandes de l'agence au guichet)
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Icon } from '../components/brand/Icon'

export function SearchBox({ to = '/bo/transferts' }: { to?: string }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  function submit(e: FormEvent) {
    e.preventDefault()
    const value = q.trim()
    if (value) navigate(`${to}?q=${encodeURIComponent(value)}`)
  }

  return (
    <form className="search" role="search" onSubmit={submit}>
      <Icon name="search" />
      <label htmlFor="search-q" className="sr">
        Rechercher un transfert
      </label>
      <input
        ref={input}
        id="search-q"
        type="search"
        placeholder="Référence, nom ou téléphone"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <kbd aria-hidden="true">/</kbd>
    </form>
  )
}
