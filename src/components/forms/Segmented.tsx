// Choix rapide en segments (filtre de période, sens…)
import './Segmented.css'

interface Option<V extends string> {
  value: V
  label: string
}

interface SegmentedProps<V extends string> {
  options: Option<V>[]
  value: V
  onChange: (value: V) => void
  wide?: boolean
  label?: string
}

export function Segmented<V extends string>({ options, value, onChange, wide, label }: SegmentedProps<V>) {
  return (
    <div className={wide ? 'seg seg--wide' : 'seg'} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
