// Étapes du registre de garde d'un transfert, calculées depuis son statut et sa chronologie
import type { TimelineEntry, TransferStatus, TransferView } from '../../../api/types'
import type { CustodyStep } from '../../../components/transfer/CustodyChain'
import { Stamp, StampSlot } from '../../../components/status/Stamp'
import { formatStamp } from '../../../utils/format'
import { TRANSFER_STATUS } from '../../../utils/labels'

export type Audience = 'client' | 'staff'
export type StepKey = 'created' | 'proof' | 'deposit' | 'processing' | 'paid'

interface StepDef {
  key: StepKey
  reached: TransferStatus | 'CREATED'
  stamp: string
  title: Record<Audience, string>
  text: Record<Audience, string>
}

const STEPS: StepDef[] = [
  {
    key: 'created',
    reached: 'CREATED',
    stamp: 'Enregistré',
    title: { client: 'Transfert enregistré', staff: 'Transfert enregistré' },
    text: { client: 'Montant et bénéficiaire enregistrés.', staff: 'Montant et bénéficiaire saisis par le client.' },
  },
  {
    key: 'proof',
    reached: 'PROOF_SUBMITTED',
    stamp: 'Reçu',
    title: { client: 'Votre dépôt', staff: 'Dépôt du client' },
    text: {
      client: 'Déposez le total puis envoyez la photo de votre reçu.',
      staff: 'Le client dépose le total et envoie son justificatif.',
    },
  },
  {
    key: 'deposit',
    reached: 'DEPOSIT_CONFIRMED',
    stamp: 'Vérifié',
    title: { client: 'Vérification par IFRIK', staff: 'Vérification du dépôt' },
    text: {
      client: 'IFRIK contrôle votre dépôt.',
      staff: 'Contrôler le montant et la référence sur le justificatif.',
    },
  },
  {
    key: 'processing',
    reached: 'PROCESSING',
    stamp: 'Autorisé',
    title: { client: 'Paiement en cours', staff: 'Autorisation du décaissement' },
    text: {
      client: 'Les fonds sont envoyés au bénéficiaire.',
      staff: 'Aucune agence ne peut payer le bénéficiaire avant cette autorisation.',
    },
  },
  {
    key: 'paid',
    reached: 'PAID',
    stamp: 'Payé',
    title: { client: 'Payé au bénéficiaire', staff: 'Payé au bénéficiaire' },
    text: { client: 'Le bénéficiaire a reçu les fonds.', staff: 'Paiement effectué au bénéficiaire.' },
  },
]

/** demande saisie au guichet : espèces comptées par l'agence, sans justificatif à contrôler */
const COUNTER_TEXT: Partial<Record<StepKey, string>> = {
  created: "Montant, motif et bénéficiaire saisis par l'agence.",
  proof: 'Le client remet le total en espèces au guichet.',
  deposit: "L'agence de collecte confirme le montant reçu.",
}

const CURRENT: Partial<Record<TransferStatus, number>> = {
  PENDING_DEPOSIT: 1,
  DEPOSIT_TO_COMPLETE: 1,
  PROOF_SUBMITTED: 2,
  DEPOSIT_CONFIRMED: 3,
  PROCESSING: 4,
  PAID: 5,
}

function reachedEntry(t: TransferView, def: StepDef): TimelineEntry | undefined {
  if (def.reached === 'CREATED') return t.timeline.find((e) => e.type === 'CREATED')
  return t.timeline.filter((e) => e.toStatus === def.reached).at(-1)
}

/** étape où le transfert s'est arrêté (annulé ou rejeté) */
function stoppedAt(t: TransferView): number {
  let last = 0
  STEPS.forEach((def, i) => {
    if (reachedEntry(t, def)) last = i
  })
  return Math.min(last + 1, STEPS.length - 1)
}

/** action du back-office → étape qui reçoit son cachet */
export const STEP_OF_ACTION: Partial<Record<string, StepKey>> = {
  CONFIRM_DEPOSIT: 'deposit',
  START_PROCESSING: 'processing',
  MARK_PAID: 'paid',
}

export function custodySteps(t: TransferView, audience: Audience, landing?: StepKey | null): CustodyStep[] {
  const stopped = t.status === 'CANCELLED' || t.status === 'REJECTED'
  const current = stopped ? stoppedAt(t) : (CURRENT[t.status] ?? 0)

  return STEPS.map((def, i) => {
    const counterText = audience === 'staff' && t.channel === 'COUNTER' ? COUNTER_TEXT[def.key] : undefined
    const base = { key: def.key, title: def.title[audience], text: counterText ?? def.text[audience] }

    if (i < current || (i === current && current === STEPS.length)) {
      const entry = reachedEntry(t, def)
      const at = entry?.createdAt ?? (def.reached === 'CREATED' ? t.createdAt : null)
      return {
        ...base,
        state: 'done' as const,
        visa: (
          <Stamp
            size="sm"
            tone="brown"
            title={def.stamp}
            by={audience === 'staff' ? entry?.actorName ?? undefined : undefined}
            date={at ? formatStamp(at) : undefined}
            landing={landing === def.key}
          />
        ),
      }
    }

    if (i === current && stopped) {
      return {
        ...base,
        state: 'failed' as const,
        reason: t.statusReason,
        visa: <Stamp size="sm" title={TRANSFER_STATUS[t.status]} date={formatStamp(t.updatedAt)} />,
      }
    }

    if (i === current && t.status === 'DEPOSIT_TO_COMPLETE') {
      return { ...base, state: 'warn' as const, reason: t.statusReason, visa: <StampSlot>À compléter</StampSlot> }
    }

    if (i === current) {
      const checks =
        audience === 'staff' && def.key === 'deposit'
          ? [
              { label: 'Justificatif reçu', ok: true },
              { label: 'Montant et référence à contrôler', ok: false },
            ]
          : undefined
      return { ...base, state: 'current' as const, checks, visa: <StampSlot>En attente</StampSlot> }
    }

    return { ...base, state: 'todo' as const, visa: <StampSlot /> }
  })
}
