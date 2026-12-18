// Envoi de fichiers (CNI recto / verso, justificatif de dépôt) : JPEG, PNG ou PDF
import { useState, type CSSProperties, type DragEvent, type ReactNode } from 'react'
import { formatSize } from '../../utils/format'
import { Icon } from '../brand/Icon'
import './Upload.css'

export const ACCEPTED_TYPES = 'image/jpeg,image/png,application/pdf'

interface FileDropProps {
  label: ReactNode
  help?: ReactNode
  invalid?: boolean
  disabled?: boolean
  onFile: (file: File) => void
  describedBy?: string
}

export function FileDrop({ label, help = 'JPEG, PNG ou PDF', invalid, disabled, onFile, describedBy }: FileDropProps) {
  const [over, setOver] = useState(false)

  function drop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    const file = e.dataTransfer.files[0]
    if (file && !disabled) onFile(file)
  }

  return (
    <label
      className={['upload', over && 'is-dragover', invalid && 'is-invalid'].filter(Boolean).join(' ')}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <input
        type="file"
        accept={ACCEPTED_TYPES}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
          e.target.value = ''
        }}
      />
      <Icon name="upload" />
      <strong>{label}</strong>
      <span>{help}</span>
    </label>
  )
}

interface FileItemProps {
  name: string
  size?: number
  meta?: ReactNode
  /** aperçu (image) */
  thumbUrl?: string | null
  actions?: ReactNode
  /** 0 à 100 pendant l'envoi */
  progress?: number
}

export function FileItem({ name, size, meta, thumbUrl, actions, progress }: FileItemProps) {
  return (
    <div className="file">
      {thumbUrl ? (
        <img className="file__thumb" src={thumbUrl} alt="" />
      ) : (
        <span className="file__thumb">
          <Icon name="file" />
        </span>
      )}
      <div>
        <strong>{name}</strong>
        <span>
          {size !== undefined && formatSize(size)}
          {size !== undefined && meta ? ' · ' : ''}
          {meta}
        </span>
      </div>
      {actions}
      {progress !== undefined && (
        <div className="file__progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ '--v': `${progress}%` } as CSSProperties} />
        </div>
      )}
    </div>
  )
}
