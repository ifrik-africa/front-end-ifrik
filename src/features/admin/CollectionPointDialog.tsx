// Création ou modification d'un point de collecte (coordonnées selon le canal)
import { useState } from 'react'
import { useSaveCollectionPoint } from '../../api/admin'
import { errorCode, errorMessage, fieldErrors } from '../../api/errors'
import type { Availability, CollectionChannel, CollectionPoint } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Dialog } from '../../components/overlays/Dialog'
import { Field } from '../../components/forms/Field'
import { Select } from '../../components/forms/inputs'
import { Notice } from '../../components/feedback/Notice'
import { useToast } from '../../components/feedback/useToast'
import { CHANNEL, DETAIL_FIELD } from '../../utils/labels'

const DETAIL_KEYS: Record<CollectionChannel, string[]> = {
  BANK: ['bankName', 'accountName', 'accountNumber'],
  PARTNER: ['address', 'openingHours'],
  MOBILE_MONEY: ['operator', 'walletPhone'],
}

interface Props {
  point: CollectionPoint | null
  country: string
  onClose: () => void
}

export function CollectionPointDialog({ point, country, onClose }: Props) {
  const [channel, setChannel] = useState<CollectionChannel>(point?.channel ?? 'BANK')
  const [label, setLabel] = useState(point?.label ?? '')
  const [availability, setAvailability] = useState<Availability>(point?.availability ?? 'AVAILABLE')
  const [order, setOrder] = useState(String(point?.displayOrder ?? 1))
  const [details, setDetails] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(point?.details ?? {}).map(([k, v]) => [k, String(v)])),
  )
  const mutation = useSaveCollectionPoint()
  const toast = useToast()
  const errors = fieldErrors(mutation.error)

  function submit() {
    const kept = Object.fromEntries(DETAIL_KEYS[channel].map((k) => [k, (details[k] ?? '').trim()]).filter(([, v]) => v))
    mutation.mutate(
      {
        id: point?.id,
        country: point?.country ?? country,
        channel,
        label: label.trim(),
        details: kept,
        availability,
        displayOrder: Number(order) || 0,
        version: point?.version,
      },
      {
        onSuccess: () => {
          toast.show(point ? 'Point de collecte modifié.' : 'Point de collecte créé.', 'ok')
          onClose()
        },
      },
    )
  }

  return (
    <Dialog
      title={point ? 'Modifier le point de collecte' : 'Nouveau point de collecte'}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" busy={mutation.isPending}>
            Enregistrer
          </Button>
        </>
      }
    >
      {mutation.error && Object.keys(errors).length === 0 && (
        <Notice tone="red" live title="Enregistrement impossible">
          {errorCode(mutation.error) === 'VERSION_CONFLICT'
            ? 'Ce point a changé entre-temps. Fermez puis rouvrez-le.'
            : errorMessage(mutation.error)}
        </Notice>
      )}
      <Field label="Libellé" error={errors.label}>
        {(c) => <input {...c} value={label} onChange={(e) => setLabel(e.target.value)} />}
      </Field>
      <div className="row2">
        <Field label="Canal" error={errors.channel}>
          {(c) => (
            <Select {...c} value={channel} onChange={(e) => setChannel(e.target.value as CollectionChannel)}>
              {(Object.keys(CHANNEL) as CollectionChannel[]).map((ch) => (
                <option key={ch} value={ch}>
                  {CHANNEL[ch]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Disponibilité" error={errors.availability}>
          {(c) => (
            <Select {...c} value={availability} onChange={(e) => setAvailability(e.target.value as Availability)}>
              <option value="AVAILABLE">Disponible</option>
              <option value="COMING_SOON">À venir</option>
            </Select>
          )}
        </Field>
      </div>
      {DETAIL_KEYS[channel].map((k) => (
        <Field key={k} label={DETAIL_FIELD[k] ?? k} optional error={errors[`details.${k}`]}>
          {(c) => (
            <input {...c} value={details[k] ?? ''} onChange={(e) => setDetails((d) => ({ ...d, [k]: e.target.value }))} />
          )}
        </Field>
      ))}
      <Field label="Ordre d'affichage" error={errors.displayOrder}>
        {(c) => <input {...c} type="number" min={0} value={order} onChange={(e) => setOrder(e.target.value)} />}
      </Field>
    </Dialog>
  )
}
