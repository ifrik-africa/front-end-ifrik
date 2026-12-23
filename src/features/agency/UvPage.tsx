// Mes UV (agent ou super partenaire) : solde, seuil d'alerte, demandes et retours d'UV, relevé
import { useState } from 'react'
import { ApiError, errorMessage } from '../../api/errors'
import { useMyAgency, useMyUvOperations, useMyUvRequests, useRequestUv, useReturnUv, useSetThreshold } from '../../api/agency'
import { useSession } from '../../auth/useSession'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/useToast'
import { OperationsTable } from '../../components/ledger/OperationsTable'
import { PageHead } from '../../components/navigation/PageHead'
import { Tabs } from '../../components/navigation/Tabs'
import { Sheet } from '../../components/overlays/Sheet'
import { Page } from '../../layout/Page'
import { formatXaf } from '../../utils/format'
import { newIdempotencyKey } from '../../utils/idempotency'
import { AgencyCounters } from './AgencyCounters'
import { AmountDialog } from './AmountDialog'
import { UvRequestsTable } from './UvRequestsTable'

type Tab = 'operations' | 'requests'
type Open = 'request' | 'return' | 'threshold' | null

export function UvPage() {
  const partner = useSession()?.user.role === 'SUPER_PARTNER'
  // niveau supérieur : IFRIK pour un super partenaire, son super partenaire pour un agent
  const upstream = partner ? 'IFRIK' : 'votre super partenaire'
  const { data: agency, error, isLoading } = useMyAgency()
  const [tab, setTab] = useState<Tab>('operations')
  const [page, setPage] = useState(0)
  const [requestPage, setRequestPage] = useState(0)
  const [open, setOpen] = useState<Open>(null)
  const [returnKey, setReturnKey] = useState(newIdempotencyKey)
  const operations = useMyUvOperations(page)
  const requests = useMyUvRequests(requestPage)
  const requestUv = useRequestUv()
  const returnUv = useReturnUv()
  const setThreshold = useSetThreshold()
  const toast = useToast()

  function close() {
    setOpen(null)
    requestUv.reset()
    returnUv.reset()
    setThreshold.reset()
  }

  const active = agency?.status === 'ACTIVE'

  return (
    <Page>
      <PageHead
        title="Mes UV"
        meta={agency ? `${agency.name} · ${agency.code} · ${agency.city}` : undefined}
        actions={
          agency && (
            <>
              <Button variant="gold" icon="plus" disabled={!active} onClick={() => setOpen('request')}>
                Demander des UV
              </Button>
              <Button variant="ghost" disabled={!active || agency.uvBalanceXaf === 0} onClick={() => setOpen('return')}>
                Rendre des UV
              </Button>
              <Button variant="ghost" icon="bell" onClick={() => setOpen('threshold')}>
                Seuil d'alerte
              </Button>
            </>
          )
        }
      />

      {error && (
        <Notice tone="red" live title="Agence indisponible">
          {errorMessage(error)}
        </Notice>
      )}
      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={2} />
        </Sheet>
      )}
      {agency && !active && (
        <Notice tone="red" title="Agence suspendue">
          Les opérations sont bloquées. Contactez {upstream}.
        </Notice>
      )}
      {agency && <AgencyCounters agency={agency} />}

      <Sheet
        title={tab === 'operations' ? 'Relevé UV' : 'Mes demandes'}
        hint={tab === 'operations' ? 'Entrées (+) et sorties (−), solde après chaque opération' : `Demandes adressées à ${upstream}`}
      >
        <Tabs<Tab>
          label="Relevé ou demandes"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'operations', label: 'Relevé UV' },
            { value: 'requests', label: 'Mes demandes', count: requests.data?.items.filter((r) => r.status === 'PENDING').length },
          ]}
        />
        {tab === 'operations' && (
          <>
            {operations.isLoading && <SkeletonBlock lines={4} />}
            {operations.data && <OperationsTable data={operations.data} caption="Relevé UV de l'agence" onPage={setPage} />}
          </>
        )}
        {tab === 'requests' && (
          <>
            {requests.isLoading && <SkeletonBlock lines={3} />}
            {requests.data && (
              <UvRequestsTable data={requests.data} onPage={setRequestPage} empty="Aucune demande d'UV envoyée" />
            )}
          </>
        )}
      </Sheet>

      {open === 'request' && (
        <AmountDialog
          title="Demander des UV"
          description={`La demande est envoyée à ${upstream}. Les UV sont ajoutés à votre solde dès qu'elle est acceptée.`}
          amountLabel="Montant demandé"
          reference="optional"
          referenceHelp="Numéro du versement fait pour payer ces UV, s'il y en a un."
          confirmLabel="Envoyer la demande"
          variant="gold"
          busy={requestUv.isPending}
          error={requestUv.error}
          onClose={close}
          onConfirm={({ amountXaf, reference }) =>
            requestUv.mutate(
              { amountXaf, paymentReference: reference },
              {
                onSuccess: () => {
                  close()
                  setTab('requests')
                  toast.show('Demande envoyée.', 'ok')
                },
              },
            )
          }
        />
      )}
      {open === 'return' && agency && (
        <AmountDialog
          title="Rendre des UV"
          description={`Les UV sont rendus à ${upstream}, qui vous remet la même somme en espèces.`}
          amountLabel="Montant rendu"
          amountHelp={`Solde disponible : ${formatXaf(agency.uvBalanceXaf)}`}
          max={agency.uvBalanceXaf}
          confirmLabel="Rendre les UV"
          busy={returnUv.isPending}
          error={returnUv.error}
          onClose={close}
          onConfirm={({ amountXaf }) =>
            returnUv.mutate(
              { amountXaf, idempotencyKey: returnKey },
              {
                onSuccess: () => {
                  setReturnKey(newIdempotencyKey())
                  close()
                  toast.show(`${formatXaf(amountXaf)} rendus.`, 'ok')
                },
                onError: (err) => {
                  if (err instanceof ApiError) setReturnKey(newIdempotencyKey())
                },
              },
            )
          }
        />
      )}
      {open === 'threshold' && agency && (
        <AmountDialog
          title="Seuil d'alerte"
          description={`Vous êtes prévenu${partner ? '' : ', ainsi que votre super partenaire,'} quand le solde UV passe sous ce montant. 0 pour ne pas être prévenu.`}
          amountLabel="Seuil"
          initial={agency.lowBalanceThresholdXaf}
          allowZero
          confirmLabel="Enregistrer"
          busy={setThreshold.isPending}
          error={setThreshold.error}
          onClose={close}
          onConfirm={({ amountXaf }) =>
            setThreshold.mutate(
              { lowBalanceThresholdXaf: amountXaf, version: agency.version },
              {
                onSuccess: () => {
                  close()
                  toast.show("Seuil d'alerte enregistré.", 'ok')
                },
              },
            )
          }
        />
      )}
    </Page>
  )
}
