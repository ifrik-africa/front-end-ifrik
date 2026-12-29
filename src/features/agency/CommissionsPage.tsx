// Commissions de l'agence : solde gagné sur les opérations, conversion en UV, relevé
import { useState } from 'react'
import { useMyAgency, useMyCommissions, useMyUvOperations, usePayOutCommissions } from '../../api/agency'
import { ApiError, errorMessage } from '../../api/errors'
import { Button } from '../../components/actions/Button'
import { CounterLine } from '../../components/data/CounterLine'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/useToast'
import { OperationsTable } from '../../components/ledger/OperationsTable'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { Page } from '../../layout/Page'
import { formatAmount, formatXaf } from '../../utils/format'
import { newIdempotencyKey } from '../../utils/idempotency'
import { AmountDialog } from './AmountDialog'
import { commissionRule } from './commissionRule'

export function CommissionsPage() {
  const { data: agency } = useMyAgency()
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState(newIdempotencyKey)
  const commissions = useMyCommissions(page)
  // la commission porte le même numéro que l'opération qui l'a produite
  const { data: operations } = useMyUvOperations(0, 100)
  const payOut = usePayOutCommissions()
  const toast = useToast()

  const balance = agency?.commissionBalanceXaf ?? 0

  function close() {
    setOpen(false)
    payOut.reset()
  }

  return (
    <Page>
      <PageHead
        title="Commissions"
        meta="Votre part sur chaque opération faite par votre agence, selon le barème IFRIK."
        actions={
          <Button variant="gold" icon="refresh" disabled={balance === 0 || agency?.status !== 'ACTIVE'} onClick={() => setOpen(true)}>
            Convertir en UV
          </Button>
        }
      />

      {agency && (
        <CounterLine
          label="Commissions"
          counters={[
            { label: 'Commissions disponibles', value: formatAmount(balance), unit: 'FCFA' },
            { label: 'Solde UV', value: formatAmount(agency.uvBalanceXaf), unit: 'UV' },
          ]}
        />
      )}

      <Notice title="Comment ça marche">
        Chaque commission est un pourcentage du montant de l'opération, arrondi au franc inférieur ; elle porte la même
        référence dans Mes UV. Convertissez vos commissions en UV pour les utiliser au guichet ; pour les retirer en
        espèces, rendez ensuite ces UV.
      </Notice>

      <Sheet title="Relevé des commissions" hint="Du plus récent au plus ancien">
        {commissions.error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Relevé indisponible">
              {errorMessage(commissions.error)}
            </Notice>
          </div>
        )}
        {commissions.isLoading && <SkeletonBlock lines={4} />}
        {commissions.data && (
          <OperationsTable
            data={commissions.data}
            detail={(o) => commissionRule(o, operations?.items ?? [])}
            caption="Relevé des commissions"
            onPage={setPage}
            empty="Aucune commission pour le moment"
          />
        )}
      </Sheet>

      {open && (
        <AmountDialog
          title="Convertir en UV"
          description="Le montant passe de vos commissions à votre solde UV."
          amountHelp={`Commissions disponibles : ${formatXaf(balance)}`}
          initial={balance}
          max={balance}
          confirmLabel="Convertir"
          variant="gold"
          busy={payOut.isPending}
          error={payOut.error}
          onClose={close}
          onConfirm={({ amountXaf }) =>
            payOut.mutate(
              { amountXaf, idempotencyKey: key },
              {
                onSuccess: () => {
                  setKey(newIdempotencyKey())
                  close()
                  toast.show(`${formatXaf(amountXaf)} convertis en UV.`, 'ok')
                },
                onError: (err) => {
                  if (err instanceof ApiError) setKey(newIdempotencyKey())
                },
              },
            )
          }
        />
      )}
    </Page>
  )
}
