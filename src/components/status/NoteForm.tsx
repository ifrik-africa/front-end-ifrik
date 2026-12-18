// Ajout d'une note interne (visible du personnel seulement)
import { useState, type FormEvent } from 'react'
import { Button } from '../actions/Button'
import './Journal.css'

interface NoteFormProps {
  busy?: boolean
  error?: string
  onAdd: (text: string, done: () => void) => void
}

export function NoteForm({ busy, error, onAdd }: NoteFormProps) {
  const [text, setText] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    const value = text.trim()
    if (value) onAdd(value, () => setText(''))
  }

  return (
    <form className="note-form field" onSubmit={submit}>
      <label className="sr" htmlFor="note-text">
        Note interne
      </label>
      <textarea
        id="note-text"
        placeholder="Note interne (non visible du client)"
        value={text}
        maxLength={2000}
        onChange={(e) => setText(e.target.value)}
        aria-invalid={error ? true : undefined}
      />
      {error && <span className="field__error">{error}</span>}
      <Button type="submit" size="sm" busy={busy} disabled={!text.trim()}>
        Ajouter la note
      </Button>
    </form>
  )
}
