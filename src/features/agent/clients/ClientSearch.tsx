// Recherche d'un client : téléphone ou numéro de pièce exact (tous les clients), nom (clients de l'agence)
import { useState } from 'react'
import { Link, type To } from 'react-router'
import { MIN_CLIENT_QUERY, useClientSearch } from '../../../api/deskClients'
import { errorMessage } from '../../../api/errors'
import type { ClientMatch } from '../../../api/types'
import { ButtonLink } from '../../../components/actions/Button'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Field } from '../../../components/forms/Field'
import { IconInput } from '../../../components/forms/inputs'
import { SheetBody } from '../../../components/overlays/Sheet'
import { StatusChip } from '../../../components/status/Status'
import { useDebounced } from '../../../utils/useDebounced'
import '../../transfers/list/TransferList.css'
import { looksLikePhone } from './deskClient'

interface ClientSearchProps {
  /** écran ouvert par un client trouvé */
  to: (client: ClientMatch) => To
  initial?: string
}

export function ClientSearch({ to, initial = '' }: ClientSearchProps) {
  const [text, setText] = useState(initial)
  const q = useDebounced(text.trim())
  const { data, error, isFetching } = useClientSearch(q)
  const ready = q.length >= MIN_CLIENT_QUERY

  return (
    <>
      <SheetBody>
        <Field label="Client" help="Téléphone, numéro de pièce ou nom.">
          {(c) => (
            <IconInput
              {...c}
              icon="search"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Rechercher un client"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          )}
        </Field>
      </SheetBody>

      {ready && isFetching && !data && <SkeletonBlock lines={2} />}
      {ready && error && (
        <SheetBody>
          <Notice tone="red" live title="Recherche impossible">
            {errorMessage(error)}
          </Notice>
        </SheetBody>
      )}
      {ready && data && data.length > 0 && (
        <ul className="tlist" aria-label="Clients trouvés">
          {data.map((client) => (
            <li key={client.id}>
              <Link to={to(client)}>
                <span className="tlist__who">{client.displayName}</span>
                <StatusChip kind="kyc" status={client.kycStatus} />
                <span className="tlist__ref">{client.phone}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {ready && data && data.length === 0 && (
        <Empty
          title="Aucun client trouvé"
          icon="users"
          action={
            <ButtonLink
              to="/guichet/clients/nouveau"
              state={{ phone: looksLikePhone(q) ? q : '' }}
              variant="primary"
              icon="plus"
            >
              Créer sa fiche
            </ButtonLink>
          }
        >
          {looksLikePhone(q)
            ? 'Ce numéro n’a pas encore de fiche.'
            : 'Par nom, seuls les clients de votre agence sont proposés. Essayez aussi son téléphone.'}
        </Empty>
      )}
    </>
  )
}
