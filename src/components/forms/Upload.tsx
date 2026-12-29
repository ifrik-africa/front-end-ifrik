// Envoi de fichiers (CNI recto / verso, justificatif de dépôt) : JPEG, PNG ou PDF, photos allégées avant l'envoi
import { useState, type CSSProperties, type DragEvent, type ReactNode } from 'react'
import { formatSize } from '../../utils/format'
import { lightenPhoto, MAX_FILE_BYTES } from '../../utils/photo'
import { Icon } from '../brand/Icon'
import { FieldError } from './Field'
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
  const [preparing, setPreparing] = useState(false)
  const [tooHeavy, setTooHeavy] = useState(false)
  const locked = disabled || preparing

  async function take(file: File | undefined) {
    if (!file || locked) return
    setTooHeavy(false)
    setPreparing(true)
    const light = await lightenPhoto(file)
    setPreparing(false)
    if (light.size > MAX_FILE_BYTES) setTooHeavy(true)
    else onFile(light)
  }

  function drop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    void take(e.dataTransfer.files[0])
  }

  return (
    <>
      <label
        className={['upload', over && 'is-dragover', (invalid || tooHeavy) && 'is-invalid'].filter(Boolean).join(' ')}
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
          disabled={locked}
          aria-describedby={describedBy}
          aria-invalid={invalid || tooHeavy || undefined}
          onChange={(e) => {
            void take(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <Icon name="upload" />
        <strong>{preparing ? 'Préparation de la photo…' : label}</strong>
        <span>{help}</span>
      </label>
      {tooHeavy && <FieldError>Fichier trop lourd : {formatSize(MAX_FILE_BYTES)} au maximum.</FieldError>}
    </>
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
