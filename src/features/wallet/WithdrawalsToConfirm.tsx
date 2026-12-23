// Retraits proposés par un agent : le client confirme avec son code PIN avant l'expiration, ou refuse
import { useState } from 'react'
import type { Withdrawal } from '../../api/types'
import { useConfirmWithdrawal, useMyWithdrawals, useRefuseWithdrawal } from '../../api/wallet'
import { Button } from '../../components/actions/Button'
import { ChargeSummary } from '../../components/ledger/ChargeSummary'
import { ConfirmDialog } from '../../components/overlays/ConfirmDialog'
import { Sheet } from '../../components/overlays/Sheet'
import { useToast } from '../../components/feedback/useToast'
import { CustodyActions } from '../../components/transfer/CustodyChain'
import { Parties } from '../../components/transfer/Parties'
import { formatTime, formatXaf } from '../../utils/format'
import { useNow } from '../../utils/useNow'
import { PinDialog } from './PinDialog'

export function WithdrawalsToConfirm() {
  const { data } = useMyWithdrawals()
  const now = useNow(5_000)
  const confirm = useConfirmWithdrawal()
  const refuse = useRefuseWithdrawal()
  const toast = useToast()
  const [open, setOpen] = useState<{ w: Withdrawal; action: 'confirm' | 'refuse' } | null>(null)

  const pending = (data?.items ?? []).filter((w) => w.status === 'PENDING' && new Date(w.expiresAt).getTime() > now)
  if (pending.length === 0 && !open) return null

  function close() {
    setOpen(null)
    confirm.reset()
    refuse.reset()
  }

  return (
    <>
      {pending.map((w) => (
        <Sheet
          key={w.id}
          title="Retrait à confirmer"
          hint={`L'agent attend votre accord. Expire à ${formatTime(w.expiresAt)}.`}
          aside={<span className="chip" data-status="PENDING">En attente</span>}
        >
          <Parties items={[{ role: 'Agent', name: w.agentName, lines: [`Code agence ${w.agentCode}`] }]} />
          <ChargeSummary
            amountLabel="Espèces remises"
            amountXaf={w.amountXaf}
            feeXaf={w.feeXaf}
            taxXaf={w.taxXaf}
            totalXaf={w.totalXaf}
          />
          <CustodyActions text="Ne confirmez que si vous êtes au guichet de cet agent.">
            <Button variant="primary" icon="lock" onClick={() => setOpen({ w, action: 'confirm' })}>
              Confirmer avec mon code
            </Button>
            <Button variant="danger" onClick={() => setOpen({ w, action: 'refuse' })}>
              Refuser
            </Button>
          </CustodyActions>
        </Sheet>
      ))}

      {open?.action === 'confirm' && (
        <PinDialog
          title="Confirmer le retrait"
          description={`${formatXaf(open.w.totalXaf)} seront débités de votre portefeuille. L'agent vous remet ensuite ${formatXaf(open.w.amountXaf)}.`}
          confirmLabel="Confirmer le retrait"
          busy={confirm.isPending}
          error={confirm.error}
          onClose={close}
          onConfirm={(pin) =>
            confirm.mutate(
              { id: open.w.id, version: open.w.version, pin },
              {
                onSuccess: () => {
                  close()
                  toast.show("Retrait confirmé. L'agent peut vous remettre les espèces.", 'ok')
                },
              },
            )
          }
        />
      )}
      {open?.action === 'refuse' && (
        <ConfirmDialog
          title="Refuser le retrait"
          description="Votre portefeuille n'est pas débité et l'agent est prévenu."
          confirmLabel="Refuser le retrait"
          busy={refuse.isPending}
          error={refuse.error}
          onClose={close}
          onConfirm={() =>
            refuse.mutate(
              { id: open.w.id, version: open.w.version },
              {
                onSuccess: () => {
                  close()
                  toast.show('Retrait refusé.', 'ok')
                },
              },
            )
          }
        />
      )}
    </>
  )
}
