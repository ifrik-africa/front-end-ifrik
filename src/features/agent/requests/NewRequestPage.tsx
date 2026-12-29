// Nouvelle demande de transfert : le client et son identité d'abord, puis le formulaire
import { useSearchParams } from 'react-router'
import { useMyAgency } from '../../../api/agency'
import { useDeskClient } from '../../../api/deskClients'
import { errorMessage } from '../../../api/errors'
import type { Agency, ClientCard } from '../../../api/types'
import { ButtonLink } from '../../../components/actions/Button'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { PageHead } from '../../../components/navigation/PageHead'
import { Stepper } from '../../../components/navigation/Stepper'
import { Sheet } from '../../../components/overlays/Sheet'
import { StatusChip } from '../../../components/status/Status'
import { Parties } from '../../../components/transfer/Parties'
import { Page } from '../../../layout/Page'
import { formatLocalDate } from '../../../utils/format'
import { ClearanceNotice } from '../clients/ClearanceNotice'
import { ClientSearch } from '../clients/ClientSearch'
import { RequestForm } from './RequestForm'

const STEPS = ['Client et identité', 'Formulaire', 'Impression', 'Encaissement']

function ChooseClient() {
  return (
    <Sheet
      title="Pour quel client ?"
      hint="Retrouvez sa fiche, ou créez-la s'il vient pour la première fois"
      aside={
        <ButtonLink to="/guichet/clients/nouveau" variant="ghost" size="sm" icon="plus">
          Nouveau client
        </ButtonLink>
      }
    >
      <ClientSearch to={(client) => `/guichet/nouvelle-demande?client=${client.id}`} />
    </Sheet>
  )
}

function ChosenClient({ card, agency }: { card: ClientCard; agency: Agency }) {
  const cleared = card.kyc.canSendTransfer
  return (
    <>
      <Sheet
        title="Client"
        aside={
          <ButtonLink to="/guichet/nouvelle-demande" variant="ghost" size="sm">
            Changer
          </ButtonLink>
        }
      >
        <Parties
          items={[
            {
              role: card.phone,
              name: card.displayName,
              lines: [
                card.idExpiryDate
                  ? `Carte n° ${card.idNumber}, valable jusqu'au ${formatLocalDate(card.idExpiryDate)}`
                  : 'Pièce non renseignée',
                <StatusChip key="kyc" kind="kyc" status={card.kyc.expired ? 'EXPIRED' : card.kyc.status} />,
              ],
            },
          ]}
        />
      </Sheet>
      {cleared ? (
        <RequestForm clientId={card.id} originCountry={agency.country} />
      ) : (
        <ClearanceNotice
          card={card}
          actions={
            <ButtonLink to={`/guichet/clients/${card.id}`} variant="primary" size="sm">
              Ouvrir sa fiche
            </ButtonLink>
          }
        />
      )}
    </>
  )
}

export function NewRequestPage() {
  const [params] = useSearchParams()
  const clientId = params.get('client') ?? ''
  const { data: agency } = useMyAgency()
  const { data: card, error, isLoading } = useDeskClient(clientId)

  return (
    <Page>
      <PageHead title="Nouvelle demande de transfert" meta={agency ? `${agency.name} · ${agency.city}` : undefined} />
      <Stepper steps={STEPS} current={card?.kyc.canSendTransfer ? 1 : 0} />
      {!clientId && <ChooseClient />}
      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={4} />
        </Sheet>
      )}
      {error && (
        <Notice tone="red" live title="Fiche indisponible">
          {errorMessage(error)}
        </Notice>
      )}
      {card && agency && <ChosenClient key={card.id} card={card} agency={agency} />}
    </Page>
  )
}
