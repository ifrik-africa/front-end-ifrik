// Décision sur un dossier KYC : valider, demander un complément, rejeter
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useKycDecision, type KycDecisionAction } from '../../../api/boKyc'
import { errorCode } from '../../../api/errors'
import { keys, type KycScope } from '../../../api/keys'
import type { KycFile } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { ConfirmDialog } from '../../../components/overlays/ConfirmDialog'
import { ReasonDialog } from '../../../components/overlays/ReasonDialog'
import { useToast } from '../../../components/feedback/useToast'

const DONE: Record<KycDecisionAction, string> = {
  VALIDATE: 'Identité validée.',
  REQUEST_COMPLEMENT: 'Complément demandé.',
  REJECT: 'Dossier rejeté.',
}

interface KycDecisionProps {
  scope: KycScope
  file: KycFile
  onDone: () => void
}

export function KycDecision({ scope, file, onDone }: KycDecisionProps) {
  const [open, setOpen] = useState<KycDecisionAction | null>(null)
  const decision = useKycDecision(scope, file.id ?? '')
  const toast = useToast()
  const qc = useQueryClient()

  const can = (a: KycDecisionAction) => file.availableActions.includes(a)
  if (!can('VALIDATE') && !can('REQUEST_COMPLEMENT') && !can('REJECT')) return null

  function close() {
    setOpen(null)
    decision.reset()
  }

  function run(action: KycDecisionAction, reason?: string) {
    decision.mutate(
      { action, version: file.version ?? 0, reason },
      {
        onSuccess: () => {
          toast.show(DONE[action], 'ok')
          setOpen(null)
          onDone()
        },
        onError: (err) => {
          if (errorCode(err) === 'VERSION_CONFLICT' || errorCode(err) === 'INVALID_STATUS_TRANSITION') {
            toast.show('Le dossier a changé entre-temps. Les données sont rechargées.', 'error')
            setOpen(null)
            qc.invalidateQueries({ queryKey: keys.kycFile(scope, file.id ?? '') })
          }
        },
      },
    )
  }

  const name = file.client?.displayName ?? [file.firstNames, file.lastName].filter(Boolean).join(' ')
  // au guichet, c'est l'agence qui lit le motif
  const reasonHelp = file.counterCheck ? "Ce motif est affiché à l'agence." : undefined

  return (
    <>
      {can('VALIDATE') && (
        <Button variant="gold" icon="check" onClick={() => setOpen('VALIDATE')}>
          Valider l'identité
        </Button>
      )}
      {can('REQUEST_COMPLEMENT') && (
        <Button variant="ghost" onClick={() => setOpen('REQUEST_COMPLEMENT')}>
          Demander un complément
        </Button>
      )}
      {can('REJECT') && (
        <Button variant="danger" onClick={() => setOpen('REJECT')}>
          Rejeter
        </Button>
      )}

      {open === 'VALIDATE' && (
        <ConfirmDialog
          title="Valider l'identité"
          description={`${name} pourra envoyer de l'argent dès maintenant.`}
          confirmLabel="Valider"
          variant="gold"
          busy={decision.isPending}
          error={decision.error}
          onConfirm={() => run('VALIDATE')}
          onClose={close}
        />
      )}
      {open === 'REQUEST_COMPLEMENT' && (
        <ReasonDialog
          title="Demander un complément"
          description={
            file.counterCheck
              ? "L'agence corrigera la fiche avec le client, puis refera le contrôle."
              : 'Le client pourra corriger son dossier puis le soumettre à nouveau.'
          }
          confirmLabel="Envoyer la demande"
          reasonLabel="Ce qui manque ou doit être corrigé"
          reasonHelp={reasonHelp}
          busy={decision.isPending}
          error={decision.error}
          onConfirm={(reason) => run('REQUEST_COMPLEMENT', reason)}
          onClose={close}
        />
      )}
      {open === 'REJECT' && (
        <ReasonDialog
          title="Rejeter le dossier"
          description="Le client ne pourra pas envoyer d'argent avec ce dossier."
          confirmLabel="Rejeter"
          reasonHelp={reasonHelp}
          danger
          busy={decision.isPending}
          error={decision.error}
          onConfirm={(reason) => run('REJECT', reason)}
          onClose={close}
        />
      )}
    </>
  )
}
