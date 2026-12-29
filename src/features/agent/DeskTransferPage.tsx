// Transfert IFRIK au guichet : recherche par référence, encaissement du dépôt (départ) ou paiement du retrait (arrivée)
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useDeskTransfer } from '../../api/desk'
import { useDeskRequest } from '../../api/deskRequests'
import { ApiError, errorMessage } from '../../api/errors'
import type { AgencyTransfer, CounterRequest } from '../../api/types'
import { Button, ButtonLink } from '../../components/actions/Button'
import { KeyValues } from '../../components/data/KeyValues'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Field } from '../../components/forms/Field'
import { Filters } from '../../components/forms/Filters'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { StatusChip } from '../../components/status/Status'
import { Page } from '../../layout/Page'
import { formatDateTime } from '../../utils/format'
import { REQUEST_STATUS } from '../../utils/labels'
import { CashOut } from './CashOut'
import { CashIn } from './requests/CashIn'

function ReferenceSearch({ initial, onSearch }: { initial: string; onSearch: (ref: string) => void }) {
  const [value, setValue] = useState(initial)
  return (
    <Filters onSubmit={() => value.trim() && onSearch(value.trim().toUpperCase())}>
      <Field label="Référence du transfert" small className="field--grow">
        {(c) => (
          <input
            {...c}
            className="mono"
            autoComplete="off"
            placeholder="IFK-…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        )}
      </Field>
      <Button type="submit" variant="primary" icon="search">
        Rechercher
      </Button>
    </Filters>
  )
}

function operationTitle({ operation, status }: AgencyTransfer): string {
  if (operation === 'CASH_OUT') return status === 'PAID' ? 'Retrait payé' : 'Retrait à payer'
  return status === 'DEPOSIT_CONFIRMED' ? 'Dépôt encaissé' : 'Dépôt à encaisser'
}

/** pourquoi une demande de l'agence n'a plus rien à faire ici */
function ownRequestText(r: CounterRequest): string {
  switch (r.status) {
    case 'DEPOSIT_CONFIRMED':
      return 'Espèces déjà encaissées. IFRIK doit autoriser le décaissement avant tout paiement.'
    case 'PROCESSING':
      return "Le bénéficiaire peut être payé dans le pays d'arrivée."
    case 'PAID':
      return `Payée le ${formatDateTime(r.paidAt)} : elle ne peut pas être payée une deuxième fois.`
    case 'PROOF_SUBMITTED':
      return 'IFRIK vérifie le justificatif de dépôt envoyé par le client.'
    default:
      return r.statusReason ?? 'Rien à encaisser ni à payer pour cette demande.'
  }
}

function NothingToDo({ own }: { own: CounterRequest | undefined }) {
  if (own) {
    return (
      <Notice
        tone="gold"
        live
        title={REQUEST_STATUS[own.status]}
        actions={
          <ButtonLink to={`/guichet/demandes/${own.reference}`} variant="primary" size="sm">
            Voir la demande
          </ButtonLink>
        }
      >
        {ownRequestText(own)}
      </Notice>
    )
  }
  return (
    <Notice tone="amber" live title="Rien à encaisser ni à payer ici pour cette référence">
      Un dépôt s'encaisse dans le pays de départ. Un retrait se paie dans le pays d'arrivée, une seule fois, après
      l'encaissement et l'autorisation d'IFRIK. Vérifiez aussi la référence.
    </Notice>
  )
}

export function DeskTransferPage() {
  const [params, setParams] = useSearchParams()
  const reference = (params.get('ref') ?? '').trim().toUpperCase()
  const { data: t, error, isLoading } = useDeskTransfer(reference)
  const notFound = error instanceof ApiError && error.status === 404
  // seules les demandes saisies à un guichet ont leur page ; un transfert préparé en ligne n'en a pas
  const own = useDeskRequest(reference, notFound || t?.status === 'DEPOSIT_CONFIRMED')

  return (
    <Page narrow>
      <PageHead
        title="Transferts en espèces"
        meta="Payer un bénéficiaire avec son code, ou encaisser un transfert préparé en ligne par le client."
      />

      <Sheet title="Rechercher un transfert" hint="Référence donnée par le client">
        <ReferenceSearch key={reference} initial={reference} onSearch={(ref) => setParams({ ref })} />
      </Sheet>

      {!reference && <Empty title="Saisissez une référence pour commencer" icon="search" />}
      {(isLoading || (notFound && own.isLoading)) && (
        <Sheet>
          <SkeletonBlock lines={3} />
        </Sheet>
      )}
      {notFound && !own.isLoading && <NothingToDo own={own.data} />}
      {error && !notFound && (
        <Notice tone="red" live title="Recherche impossible">
          {errorMessage(error)}
        </Notice>
      )}

      {t && (
        <Sheet key={t.reference} title={operationTitle(t)} aside={<StatusChip kind="requestShort" status={t.status} />}>
          <KeyValues
            items={[
              { label: 'Référence', value: <span className="mono">{t.reference}</span> },
              {
                label: 'Opération',
                value: t.operation === 'CASH_OUT' ? 'Retrait en espèces (arrivée)' : 'Dépôt en espèces (départ)',
              },
              ...(t.beneficiaryFullName ? [{ label: 'Bénéficiaire', value: t.beneficiaryFullName }] : []),
            ]}
          />
          {t.operation === 'CASH_OUT' ? (
            <CashOut t={t} />
          ) : (
            <CashIn
              reference={t.reference}
              version={t.version}
              dueXaf={t.cashXaf}
              next={
                own.data && (
                  <ButtonLink to={`/guichet/demandes/${t.reference}`} variant="primary">
                    Voir la demande
                  </ButtonLink>
                )
              }
            />
          )}
        </Sheet>
      )}
    </Page>
  )
}
