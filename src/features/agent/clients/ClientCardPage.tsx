// Fiche d'un client : identité, vérification au guichet, décision (statut, date, auteur) et ses demandes
import { useParams } from 'react-router'
import { useDeskClient } from '../../../api/deskClients'
import { useDeskRequests } from '../../../api/deskRequests'
import { errorMessage } from '../../../api/errors'
import type { ClientCard } from '../../../api/types'
import { ButtonLink } from '../../../components/actions/Button'
import { KeyValues } from '../../../components/data/KeyValues'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { Stamp } from '../../../components/status/Stamp'
import { StatusPill } from '../../../components/status/Status'
import { Column, Grid, Page, Side } from '../../../layout/Page'
import { formatDateTime, formatStamp } from '../../../utils/format'
import { KYC_STATUS } from '../../../utils/labels'
import { RequestList } from '../requests/RequestList'
import { ClearanceNotice } from './ClearanceNotice'
import { IdentityCheck } from './IdentityCheck'
import { IdentitySheet } from './IdentitySheet'

function Decision({ card }: { card: ClientCard }) {
  const { status, expired, check, decidedAt, decidedBy } = card.kyc
  const decided = (status === 'VALIDATED' || status === 'REJECTED') && decidedAt
  if (!check && !decided) return null
  return (
    <Sheet title="Contrôle et décision">
      {check && (
        <KeyValues
          items={[
            { label: 'Contrôlé par', value: check.checkedByName ?? '—' },
            { label: 'Agence', value: check.agencyLabel },
            { label: 'Contrôlé le', value: formatDateTime(check.checkedAt) },
            { label: 'Remarque', value: check.note ?? '—' },
          ]}
        />
      )}
      {decided && (
        <SheetBody>
          <Stamp
            size="lg"
            tone={status === 'VALIDATED' && !expired ? 'green' : 'red'}
            tilt={-4}
            title={expired ? 'Expiré' : KYC_STATUS[status]}
            by={decidedBy ?? 'IFRIK'}
            date={formatStamp(decidedAt)}
          />
        </SheetBody>
      )}
    </Sheet>
  )
}

function ClientRequests({ clientId }: { clientId: string }) {
  const { data } = useDeskRequests({ clientId, page: 0, size: 5, sort: ['createdAt,desc'] })
  return (
    <Sheet title="Ses demandes" hint="Saisies ou encaissées dans votre agence">
      {!data && <SkeletonBlock lines={2} />}
      {data && data.items.length === 0 && <Empty title="Aucune demande" icon="transfer" />}
      {data && data.items.length > 0 && <RequestList items={data.items} />}
    </Sheet>
  )
}

export function ClientCardPage() {
  const { id = '' } = useParams()
  const { data: card, error, isLoading } = useDeskClient(id)
  const back = { to: '/guichet/clients', label: 'Clients' }

  if (!card) {
    return (
      <Page>
        <PageHead title="Client" back={back} />
        {isLoading && (
          <Sheet>
            <SkeletonBlock lines={6} />
          </Sheet>
        )}
        {error && (
          <Notice tone="red" live title="Fiche indisponible">
            {errorMessage(error)}
          </Notice>
        )}
      </Page>
    )
  }

  const { kyc } = card
  return (
    <Page>
      <PageHead
        title={card.displayName}
        back={back}
        meta={
          <>
            <StatusPill kind="kyc" status={kyc.expired ? 'EXPIRED' : kyc.status} /> {card.phone}
          </>
        }
        actions={
          kyc.canSendTransfer && (
            <ButtonLink to={`/guichet/nouvelle-demande?client=${card.id}`} variant="gold" icon="plus">
              Nouvelle demande de transfert
            </ButtonLink>
          )
        }
      />
      <ClearanceNotice card={card} />
      <Grid kind="detail">
        <Column>
          {/* pièce expirée : la nouvelle carte est d'abord recopiée dans la fiche */}
          {kyc.editable && !kyc.expired && <IdentityCheck card={card} />}
          <IdentitySheet card={card} />
        </Column>
        <Side kind="detail">
          <Decision card={card} />
          <ClientRequests clientId={card.id} />
        </Side>
      </Grid>
    </Page>
  )
}
