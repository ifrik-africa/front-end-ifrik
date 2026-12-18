// Sens du transfert : pays de départ ⇄ pays d'arrivée (corridors actifs)
import type { Corridor } from '../../../api/types'
import { Field } from '../../../components/forms/Field'
import { Select } from '../../../components/forms/inputs'
import { Icon } from '../../../components/brand/Icon'
import './DirectionPicker.css'

interface DirectionPickerProps {
  corridors: Corridor[]
  origin: string
  destination: string
  countryName: (code: string) => string
  onChange: (origin: string, destination: string) => void
}

export function DirectionPicker({ corridors, origin, destination, countryName, onChange }: DirectionPickerProps) {
  const active = corridors.filter((c) => c.active)
  const origins = [...new Set(active.map((c) => c.originCountry))]
  const destinations = active.filter((c) => c.originCountry === origin).map((c) => c.destinationCountry)
  const reverse = active.some((c) => c.originCountry === destination && c.destinationCountry === origin)
  const turned = origin !== (origins[0] ?? origin)

  return (
    <div className="direction">
      <Field label="Pays de départ">
        {(c) => (
          <Select
            {...c}
            value={origin}
            onChange={(e) => {
              const next = e.target.value
              const dest = active.find((x) => x.originCountry === next)?.destinationCountry ?? destination
              onChange(next, dest)
            }}
          >
            {origins.map((o) => (
              <option key={o} value={o}>
                {countryName(o)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <button
        type="button"
        className={turned ? 'direction__swap is-turned' : 'direction__swap'}
        onClick={() => onChange(destination, origin)}
        disabled={!reverse}
        aria-label="Inverser le sens"
        title="Inverser le sens"
      >
        <Icon name="transfer" />
      </button>
      <Field label="Pays d'arrivée">
        {(c) => (
          <Select {...c} value={destination} onChange={(e) => onChange(origin, e.target.value)}>
            {destinations.map((d) => (
              <option key={d} value={d}>
                {countryName(d)}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </div>
  )
}
