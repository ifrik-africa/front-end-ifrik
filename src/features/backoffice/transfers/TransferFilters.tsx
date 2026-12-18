// Filtres de la liste des transferts : recherche, statut, sens, période
import { useState } from 'react'
import type { TransferStatus } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { Field } from '../../../components/forms/Field'
import { Select } from '../../../components/forms/inputs'
import { Filters } from '../../../components/forms/Filters'
import { TRANSFER_STATUS } from '../../../utils/labels'
import type { ListParams } from '../../../utils/useListParams'

export function TransferFilters({ list }: { list: ListParams }) {
  const [q, setQ] = useState(list.get('q'))
  const [from, setFrom] = useState(list.get('from'))
  const [to, setTo] = useState(list.get('to'))

  return (
    <Filters onSubmit={() => list.setFilters({ q: q.trim(), from, to })}>
      <Field label="Recherche" small className="field--grow">
        {(c) => (
          <input {...c} type="search" placeholder="Référence, nom, téléphone" value={q} onChange={(e) => setQ(e.target.value)} />
        )}
      </Field>
      <Field label="Statut" small>
        {(c) => (
          <Select {...c} value={list.get('status')} onChange={(e) => list.setFilters({ status: e.target.value })}>
            <option value="">Tous</option>
            {(Object.keys(TRANSFER_STATUS) as TransferStatus[]).map((s) => (
              <option key={s} value={s}>
                {TRANSFER_STATUS[s]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Sens" small>
        {(c) => (
          <Select
            {...c}
            value={list.get('originCountry')}
            onChange={(e) => list.setFilters({ originCountry: e.target.value })}
          >
            <option value="">Les deux</option>
            <option value="TD">Tchad → Cameroun</option>
            <option value="CM">Cameroun → Tchad</option>
          </Select>
        )}
      </Field>
      <Field label="Du" small>
        {(c) => <input {...c} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />}
      </Field>
      <Field label="Au" small>
        {(c) => <input {...c} type="date" value={to} onChange={(e) => setTo(e.target.value)} />}
      </Field>
      <Button type="submit" variant="ghost" icon="filter">
        Filtrer
      </Button>
    </Filters>
  )
}
