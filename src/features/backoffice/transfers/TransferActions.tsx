// Décisions du back-office sur un transfert, selon les actions permises par l'API
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTransferDecision, type StaffTransferAction } from '../../../api/boTransfers'
import { errorCode } from '../../../api/errors'
import { keys } from '../../../api/keys'
import type { TransferView } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { ConfirmDialog } from '../../../components/overlays/ConfirmDialog'
import { ReasonDialog } from '../../../components/overlays/ReasonDialog'
import { useToast } from '../../../components/feedback/useToast'
import { formatXaf } from '../../../utils/format'

interface ActionDef {
  label: string
  variant: 'primary' | 'gold' | 'danger' | 'ghost'
  reason: boolean
  title: string
  description: (t: TransferView) => string
  done: string
}

const ACTIONS: Record<StaffTransferAction, ActionDef> = {
  CONFIRM_DEPOSIT: {
    label: 'Confirmer le dépôt',
    variant: 'gold',
    reason: false,
    title: 'Confirmer le dépôt',
    description: (t) => `Le justificatif correspond bien à un dépôt de ${formatXaf(t.totalXaf)} avec la référence ${t.reference}.`,
    done: 'Dépôt confirmé.',
  },
  REJECT_DEPOSIT: {
    label: 'Refuser le justificatif',
    variant: 'danger',
    reason: true,
    title: 'Refuser le justificatif',
    description: () => 'Le client devra compléter son dépôt ou envoyer un nouveau justificatif.',
    done: 'Justificatif refusé.',
  },
  START_PROCESSING: {
    label: 'Autoriser le décaissement',
    variant: 'primary',
    reason: false,
    title: 'Autoriser le décaissement',
    description: (t) => `${t.beneficiary.fullName} pourra recevoir ${formatXaf(t.amountXaf)}. Aucun paiement n'est possible avant.`,
    done: 'Décaissement autorisé.',
  },
  MARK_PAID: {
    label: 'Marquer payé',
    variant: 'gold',
    reason: false,
    title: 'Marquer le transfert comme payé',
    description: (t) => `Le bénéficiaire ${t.beneficiary.fullName} a reçu ${formatXaf(t.amountXaf)}.`,
    done: 'Transfert payé.',
  },
  CANCEL: {
    label: 'Annuler',
    variant: 'danger',
    reason: true,
    title: 'Annuler le transfert',
    description: () => 'Si un dépôt a déjà été confirmé, un remboursement sera à prévoir.',
    done: 'Transfert annulé.',
  },
  REJECT: {
    label: 'Rejeter',
    variant: 'danger',
    reason: true,
    title: 'Rejeter le transfert',
    description: () => 'Le transfert sera définitivement arrêté.',
    done: 'Transfert rejeté.',
  },
}

const ORDER: StaffTransferAction[] = ['CONFIRM_DEPOSIT', 'START_PROCESSING', 'MARK_PAID', 'REJECT_DEPOSIT', 'CANCEL', 'REJECT']

interface TransferActionsProps {
  transfer: TransferView
  onDone: (action: StaffTransferAction) => void
}

export function TransferActions({ transfer, onDone }: TransferActionsProps) {
  const [open, setOpen] = useState<StaffTransferAction | null>(null)
  const decision = useTransferDecision(transfer.id)
  const toast = useToast()
  const qc = useQueryClient()

  const available = ORDER.filter((a) => transfer.availableActions.includes(a))
  if (available.length === 0) return null

  function close() {
    setOpen(null)
    decision.reset()
  }

  function run(action: StaffTransferAction, reason?: string) {
    decision.mutate(
      { action, version: transfer.version, reason },
      {
        onSuccess: () => {
          toast.show(ACTIONS[action].done, 'ok')
          setOpen(null)
          onDone(action)
        },
        onError: (err) => {
          if (errorCode(err) === 'VERSION_CONFLICT' || errorCode(err) === 'INVALID_STATUS_TRANSITION') {
            toast.show('Le transfert a changé entre-temps. Les données sont rechargées.', 'error')
            setOpen(null)
            qc.invalidateQueries({ queryKey: keys.boTransfer(transfer.id) })
          }
        },
      },
    )
  }

  const def = open ? ACTIONS[open] : null

  return (
    <>
      {available.map((a) => (
        <Button key={a} variant={ACTIONS[a].variant} onClick={() => setOpen(a)}>
          {ACTIONS[a].label}
        </Button>
      ))}

      {open && def && def.reason && (
        <ReasonDialog
          title={def.title}
          description={def.description(transfer)}
          confirmLabel={def.label}
          danger
          busy={decision.isPending}
          error={decision.error}
          onConfirm={(reason) => run(open, reason)}
          onClose={close}
        />
      )}
      {open && def && !def.reason && (
        <ConfirmDialog
          title={def.title}
          description={def.description(transfer)}
          confirmLabel={def.label}
          variant={def.variant === 'gold' ? 'gold' : 'primary'}
          busy={decision.isPending}
          error={decision.error}
          onConfirm={() => run(open)}
          onClose={close}
        />
      )}
    </>
  )
}
