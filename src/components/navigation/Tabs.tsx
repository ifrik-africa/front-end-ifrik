// Onglets avec compteur
import './Tabs.css'

interface Tab<V extends string> {
  value: V
  label: string
  count?: number
}

interface TabsProps<V extends string> {
  tabs: Tab<V>[]
  value: V
  onChange: (value: V) => void
  label?: string
}

export function Tabs<V extends string>({ tabs, value, onChange, label }: TabsProps<V>) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" aria-selected={t.value === value} onClick={() => onChange(t.value)}>
          {t.label}
          {t.count !== undefined && <b>{t.count}</b>}
        </button>
      ))}
    </div>
  )
}
