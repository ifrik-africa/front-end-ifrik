// Accepter (UV transférés depuis le solde du décideur) ou refuser (motif obligatoire) une demande d'UV
import type { UseMutationResult } from '@tanstack/react-query'
import type { UvRequest } from '../../api/types'
import { useToast } from '../../components/feedback/useToast'
import { ConfirmDialog } from '../../components/overlays/ConfirmDialog'
import { ReasonDialog } from '../../components/overlays/ReasonDialog'
import { formatXaf } from '../../utils/format'
import type { Decision } from './UvRequestsTable'

type DecideArgs = { id: string; approve: boolean; version: number; reason?: string }

interface UvRequestDecisionProps {
  decision: Decision
  mutation: UseMutationResult<UvRequest, Error, DecideArgs>
  /** effet de l'acceptation, affiché avant de confirmer */
  approveText: (r: UvRequest) => string
  onClose: () => void
}

export function UvRequestDecision({ decision, mutation, approveText, onClose }: UvRequestDecisionProps) {
  const toast = useToast()
  const r = decision.request

  function close() {
    mutation.reset()
    onClose()
  }

  function decide(reason?: string) {
    mutation.mutate(
      { id: r.id, approve: decision.approve, version: r.version, reason },
      {
        onSuccess: () => {
          toast.show(decision.approve ? 'Demande acceptée : UV transférés.' : 'Demande refusée.', 'ok')
          close()
        },
      },
    )
  }

  return decision.approve ? (
    <ConfirmDialog
      title="Accepter la demande"
      description={approveText(r)}
      confirmLabel="Accepter et transférer"
      busy={mutation.isPending}
      error={mutation.error}
      onConfirm={() => decide()}
      onClose={close}
    />
  ) : (
    <ReasonDialog
      title="Refuser la demande"
      description={`Demande de ${formatXaf(r.amountXaf)} de ${r.agencyName}.`}
      confirmLabel="Refuser"
      danger
      reasonHelp="Ce motif est visible par l'agence."
      busy={mutation.isPending}
      error={mutation.error}
      onConfirm={decide}
      onClose={close}
    />
  )
}
