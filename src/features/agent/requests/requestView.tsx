// Lecture d'une demande de transfert du guichet : statuts regroupés, étapes avec leur visa, montant compté
import type { CounterRequest, TransferStatus } from '../../../api/types'
import { Stamp, StampSlot } from '../../../components/status/Stamp'
import type { CustodyStep, StepState } from '../../../components/transfer/CustodyChain'
import { formatStamp, formatXaf } from '../../../utils/format'
import { REQUEST_STATUS } from '../../../utils/labels'

export type RequestView = 'collect' | 'collected' | 'paid' | 'stopped'

/** files de la liste des demandes */
export const VIEW_STATUS: Record<RequestView, TransferStatus[]> = {
  collect: ['PENDING_DEPOSIT', 'PROOF_SUBMITTED', 'DEPOSIT_TO_COMPLETE'],
  collected: ['DEPOSIT_CONFIRMED', 'PROCESSING'],
  paid: ['PAID'],
  stopped: ['CANCELLED', 'REJECTED'],
}

/** espèces encore attendues au guichet */
export function canCollect(status: TransferStatus): boolean {
  return status === 'PENDING_DEPOSIT' || status === 'DEPOSIT_TO_COMPLETE'
}

/** l'agence n'enregistre que le total exact : écart signalé avant la confirmation */
export function countGap(counted: number | null, dueXaf: number): string | undefined {
  if (counted === null) return 'Saisissez le montant que vous avez compté.'
  if (counted < dueXaf) return `Il manque ${formatXaf(dueXaf - counted)} : encaissez le total avant de confirmer.`
  if (counted > dueXaf) return `${formatXaf(counted - dueXaf)} en trop : rendez la différence au client.`
  return undefined
}

function printed(count: number): string {
  if (count === 0) return 'À imprimer et à faire signer par le client.'
  return count === 1 ? 'Original imprimé.' : `Original imprimé, ${count - 1} duplicata.`
}

/** étapes franchies : enregistrée, imprimée, encaissée, autorisée, payée */
export function requestSteps(r: CounterRequest): CustodyStep[] {
  const collected = r.receivedXaf !== null || VIEW_STATUS.collected.includes(r.status) || r.status === 'PAID'
  const authorized = r.status === 'PROCESSING' || r.status === 'PAID'
  const stopped = VIEW_STATUS.stopped.includes(r.status)
  const received = r.receivedXaf === null ? '' : `${formatXaf(r.receivedXaf)} reçus. `

  const steps = [
    {
      key: 'created',
      title: 'Demande enregistrée',
      text: 'Client, bénéficiaire, montant et motif.',
      done: true,
      stamp: 'Enregistrée',
      at: r.createdAt,
    },
    {
      key: 'printed',
      title: 'Demande imprimée et signée',
      text: printed(r.printCount),
      done: r.printCount > 0,
      stamp: 'Imprimée',
    },
    {
      key: 'collected',
      title: 'Espèces encaissées',
      text: collected ? `${received}Montant confirmé par l'agence.` : "L'agence habilitée confirme le montant reçu.",
      done: collected,
      stamp: 'Encaissée',
    },
    {
      key: 'authorized',
      title: 'Décaissement autorisé',
      text: 'IFRIK autorise le paiement après contrôle. Avant, aucune agence ne peut payer.',
      done: authorized,
      stamp: 'Autorisé',
    },
    {
      key: 'paid',
      title: 'Bénéficiaire payé',
      text: `${r.beneficiary.fullName} reçoit ${formatXaf(r.amountXaf)}.`,
      done: r.status === 'PAID',
      stamp: 'Payé',
      at: r.paidAt,
    },
  ]
  // une demande encaissée sans avoir été imprimée continue d'avancer
  const next = steps.map((s) => s.done).lastIndexOf(true) + 1

  return steps.map(({ key, title, text, done, stamp, at }, i) => {
    let state: StepState = done ? 'done' : i === next ? 'current' : 'todo'
    let visa = <StampSlot>{state === 'current' ? 'En attente' : undefined}</StampSlot>
    if (done) visa = <Stamp size="sm" tone="brown" title={stamp} date={at ? formatStamp(at) : undefined} />
    if (stopped && i === next) {
      state = 'failed'
      visa = <Stamp size="sm" title={REQUEST_STATUS[r.status]} />
    }
    return { key, title, text, state, visa, reason: state === 'failed' ? r.statusReason : undefined }
  })
}
