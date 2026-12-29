// Encaissement au guichet : l'agent saisit le montant compté, égal au total, puis confirme
import { useState, type ReactNode } from 'react'
import { useMyAgency } from '../../../api/agency'
import { useCashIn } from '../../../api/desk'
import { errorCode, errorMessage } from '../../../api/errors'
import { Button } from '../../../components/actions/Button'
import { Notice } from '../../../components/feedback/Notice'
import { Field } from '../../../components/forms/Field'
import { Filters } from '../../../components/forms/Filters'
import { AmountInput } from '../../../components/forms/inputs'
import { ConfirmDialog } from '../../../components/overlays/ConfirmDialog'
import { SheetBody } from '../../../components/overlays/Sheet'
import { Stamp } from '../../../components/status/Stamp'
import { formatStamp, formatXaf, parseAmount, typedAmount } from '../../../utils/format'
import '../../transfers/deposit/DepositInstructions.css'
import { countGap } from './requestView'

interface CashInProps {
  reference: string
  version: number
  /** montant envoyé et frais compris */
  dueXaf: number
  /** suite proposée une fois les espèces encaissées */
  next?: ReactNode
  onCollected?: () => void
}

export function CashIn({ reference, version, dueXaf, next, onCollected }: CashInProps) {
  const { data: agency } = useMyAgency()
  const cashIn = useCashIn()
  const [amount, setAmount] = useState('')
  const [tried, setTried] = useState(false)
  const [open, setOpen] = useState(false)
  const counted = parseAmount(amount)
  const gap = countGap(counted, dueXaf)
  // le total a pu changer entre-temps : l'API a le dernier mot
  const refused = errorCode(cashIn.error) === 'RECEIVED_AMOUNT_MISMATCH' ? errorMessage(cashIn.error) : undefined

  if (cashIn.isSuccess) {
    return (
      <div className="issued issued--end" role="status">
        <Stamp title="Encaissée" sub={reference} date={formatStamp(new Date().toISOString())} tone="green" landing />
        <p>
          {formatXaf(counted)} reçus. Le décaissement attend l'autorisation d'IFRIK : le bénéficiaire ne peut pas encore
          être payé.
        </p>
        {next && <div className="issued__actions">{next}</div>}
      </div>
    )
  }

  if (agency && !agency.permissions.includes('CASH_COLLECTION')) {
    return (
      <SheetBody>
        <Notice tone="amber" title="Agence non habilitée à encaisser">
          Le client remet les espèces dans une agence de collecte habilitée, avec sa demande signée. L'habilitation est
          donnée par IFRIK.
        </Notice>
      </SheetBody>
    )
  }

  return (
    <>
      <SheetBody>
        <div className="amount-due">
          <span>À encaisser en espèces</span>
          <strong className="mono">{formatXaf(dueXaf)}</strong>
          <small>Montant envoyé et frais compris. Le même montant est débité de votre solde UV.</small>
        </div>
      </SheetBody>
      <Filters
        onSubmit={() => {
          setTried(true)
          if (!gap) setOpen(true)
        }}
      >
        <Field
          label="Montant compté"
          help="Comptez les espèces, puis saisissez le montant reçu."
          error={refused ?? (tried ? gap : undefined)}
          className="field--grow"
        >
          {(c) => (
            <AmountInput
              {...c}
              placeholder="0"
              value={amount}
              onChange={(e) => {
                setAmount(typedAmount(e.target.value))
                if (cashIn.error) cashIn.reset()
              }}
            />
          )}
        </Field>
        <Button type="submit" variant="gold" icon="cash" size="block">
          Confirmer l'encaissement
        </Button>
      </Filters>
      {open && (
        <ConfirmDialog
          title="Confirmer l'encaissement"
          description={`Vous avez reçu ${formatXaf(counted)} en espèces pour la demande ${reference}. L'opération ne peut pas être annulée.`}
          confirmLabel="J'ai reçu les espèces"
          variant="gold"
          busy={cashIn.isPending}
          error={refused ? undefined : cashIn.error}
          onClose={() => {
            setOpen(false)
            cashIn.reset()
          }}
          onConfirm={() =>
            cashIn.mutate(
              { reference, version, receivedXaf: counted ?? 0 },
              {
                onSuccess: () => {
                  setOpen(false)
                  onCollected?.()
                },
                onError: (err) => {
                  // montant refusé : retour au champ du montant
                  if (errorCode(err) === 'RECEIVED_AMOUNT_MISMATCH') setOpen(false)
                },
              },
            )
          }
        />
      )}
    </>
  )
}
