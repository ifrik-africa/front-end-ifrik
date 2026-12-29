// Portefeuille d'un client vu par IFRIK : solde, relevé, suspension, réinitialisation du code PIN
import { useState } from 'react'
import { useParams } from 'react-router'
import { useBoWallet, useBoWalletOperations, useResetPin, useSetWalletStatus } from '../../../api/boWallets'
import { errorMessage } from '../../../api/errors'
import { Button } from '../../../components/actions/Button'
import { CounterLine } from '../../../components/data/CounterLine'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { useToast } from '../../../components/feedback/useToast'
import { OperationsTable } from '../../../components/ledger/OperationsTable'
import { PageHead } from '../../../components/navigation/PageHead'
import { ConfirmDialog } from '../../../components/overlays/ConfirmDialog'
import { Sheet } from '../../../components/overlays/Sheet'
import { Page } from '../../../layout/Page'
import { formatAmount, formatDate } from '../../../utils/format'
import { countryLabel, PIN_STATUS, WALLET_STATUS } from '../../../utils/labels'

export function BoWalletPage() {
  const { userId = '' } = useParams()
  const { data: wallet, error, isLoading } = useBoWallet(userId)
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState<'status' | 'pin' | null>(null)
  const operations = useBoWalletOperations(userId, page, Boolean(wallet))
  const setStatus = useSetWalletStatus(userId)
  const resetPin = useResetPin(userId)
  const toast = useToast()
  const back = { to: '/bo/clients', label: 'Clients' }

  function close() {
    setOpen(null)
    setStatus.reset()
    resetPin.reset()
  }

  if (error || isLoading || wallet === undefined) {
    return (
      <Page>
        <PageHead title="Portefeuille" back={back} />
        {error ? (
          <Notice tone="red" live title="Portefeuille indisponible">
            {errorMessage(error)}
          </Notice>
        ) : (
          <Sheet>
            <SkeletonBlock lines={4} />
          </Sheet>
        )}
      </Page>
    )
  }

  if (wallet === null) {
    return (
      <Page>
        <PageHead title="Portefeuille" back={back} />
        <Sheet>
          <Empty title="Ce client n'a pas ouvert de portefeuille" icon="wallet">
            Le client l'ouvre lui-même depuis son application, une fois son identité vérifiée.
          </Empty>
        </Sheet>
      </Page>
    )
  }

  const suspended = wallet.status === 'SUSPENDED'

  return (
    <Page>
      <PageHead
        title={`Portefeuille de ${wallet.holderName}`}
        meta={`${wallet.phone} · ${countryLabel(wallet.country)} · ouvert le ${formatDate(wallet.createdAt)}`}
        back={back}
        actions={
          <>
            <Button variant="ghost" icon="lock" disabled={wallet.pinStatus === 'TO_CHOOSE'} onClick={() => setOpen('pin')}>
              Réinitialiser le code PIN
            </Button>
            <Button variant={suspended ? 'primary' : 'danger'} onClick={() => setOpen('status')}>
              {suspended ? 'Réactiver' : 'Suspendre'}
            </Button>
          </>
        }
      />

      {wallet.pinStatus === 'BLOCKED' && (
        <Notice tone="red" title="Code PIN bloqué">
          Trois codes faux ont été saisis. Vérifiez l'identité du client avant de réinitialiser son code.
        </Notice>
      )}

      <CounterLine
        label="Portefeuille"
        counters={[
          { label: 'Solde', value: formatAmount(wallet.balanceXaf), unit: 'FCFA' },
          { label: 'Portefeuille', value: WALLET_STATUS[wallet.status], warn: suspended },
          { label: 'Code PIN', value: PIN_STATUS[wallet.pinStatus], warn: wallet.pinStatus === 'BLOCKED' },
        ]}
      />

      <Sheet title="Relevé" hint="Du plus récent au plus ancien">
        {operations.isLoading && <SkeletonBlock lines={4} />}
        {operations.data && <OperationsTable data={operations.data} caption="Relevé du portefeuille" onPage={setPage} />}
      </Sheet>

      {open === 'status' && (
        <ConfirmDialog
          title={suspended ? 'Réactiver le portefeuille' : 'Suspendre le portefeuille'}
          description={
            suspended
              ? 'Le client pourra de nouveau déposer, retirer, envoyer et payer.'
              : 'Toutes les opérations du client sont bloquées. Son solde est conservé.'
          }
          confirmLabel={suspended ? 'Réactiver' : 'Suspendre'}
          busy={setStatus.isPending}
          error={setStatus.error}
          onClose={close}
          onConfirm={() =>
            setStatus.mutate(
              { status: suspended ? 'ACTIVE' : 'SUSPENDED', version: wallet.version },
              {
                onSuccess: () => {
                  close()
                  toast.show(suspended ? 'Portefeuille réactivé.' : 'Portefeuille suspendu.', 'ok')
                },
              },
            )
          }
        />
      )}
      {open === 'pin' && (
        <ConfirmDialog
          title="Réinitialiser le code PIN"
          description="À faire seulement après avoir vérifié l'identité du client. Il choisira un nouveau code dans son application."
          confirmLabel="Réinitialiser"
          busy={resetPin.isPending}
          error={resetPin.error}
          onClose={close}
          onConfirm={() =>
            resetPin.mutate(undefined, {
              onSuccess: () => {
                close()
                toast.show('Code PIN réinitialisé : le client est prévenu.', 'ok')
              },
            })
          }
        />
      )}
    </Page>
  )
}
