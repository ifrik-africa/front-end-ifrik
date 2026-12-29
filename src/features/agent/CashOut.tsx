// Paiement d'un retrait : pièce du bénéficiaire vérifiée, code de retrait à 8 chiffres, espèces remises
import { useState } from 'react'
import { useCashOut } from '../../api/desk'
import { errorCode } from '../../api/errors'
import type { AgencyTransfer } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { Field } from '../../components/forms/Field'
import { Filters } from '../../components/forms/Filters'
import { PinInput } from '../../components/forms/PinInput'
import { ConfirmDialog } from '../../components/overlays/ConfirmDialog'
import { Stamp } from '../../components/status/Stamp'
import { formatStamp, formatXaf } from '../../utils/format'
import '../transfers/deposit/DepositInstructions.css'

/** message d'un code de retrait refusé */
function pickupError(err: unknown): string | undefined {
  const code = errorCode(err)
  if (code === 'INVALID_PICKUP_CODE') return 'Code incorrect. Après 5 erreurs, le retrait est bloqué.'
  if (code === 'PICKUP_CODE_LOCKED') return 'Trop de codes faux : retrait bloqué. Le client doit contacter IFRIK.'
  return undefined
}

export function CashOut({ t }: { t: AgencyTransfer }) {
  const cashOut = useCashOut()
  const [code, setCode] = useState('')
  const [touched, setTouched] = useState(false)
  const [open, setOpen] = useState(false)
  const codeError =
    (touched && code.length !== 8 ? 'Le code contient 8 chiffres.' : undefined) ?? pickupError(cashOut.error)

  if (cashOut.isSuccess) {
    return (
      <div className="issued issued--end" role="status">
        <Stamp
          size="md"
          title="Payé"
          sub={t.reference}
          date={formatStamp(new Date().toISOString())}
          tone="green"
          landing
        />
        <p>Remettez {formatXaf(t.cashXaf)} au bénéficiaire. Le même montant est crédité sur votre solde UV.</p>
      </div>
    )
  }

  return (
    <>
      <div className="sheet__body">
        <div className="amount-due">
          <span>À remettre au bénéficiaire</span>
          <strong className="mono">{formatXaf(t.cashXaf)}</strong>
          <small>Vérifiez sa pièce d'identité : {t.beneficiaryFullName}.</small>
        </div>
      </div>
      <Filters
        onSubmit={() => {
          setTouched(true)
          if (code.length === 8) setOpen(true)
        }}
      >
        <Field
          label="Code de retrait"
          help="Les 8 chiffres reçus par l'expéditeur."
          error={codeError}
          className="field--grow"
        >
          {(c) => <PinInput {...c} length={8} value={code} onChange={setCode} placeholder="••••••••" />}
        </Field>
        <Button type="submit" variant="gold" icon="payout">
          Payer
        </Button>
      </Filters>
      {open && (
        <ConfirmDialog
          title="Payer le bénéficiaire"
          description={`Avez-vous vérifié la pièce d'identité du bénéficiaire (${t.beneficiaryFullName}) ? Vous lui remettez ${formatXaf(t.cashXaf)} en espèces.`}
          confirmLabel="Payer le retrait"
          variant="gold"
          busy={cashOut.isPending}
          error={pickupError(cashOut.error) ? undefined : cashOut.error}
          onClose={() => setOpen(false)}
          onConfirm={() =>
            cashOut.mutate(
              { reference: t.reference, version: t.version, pickupCode: code },
              {
                onSuccess: () => setOpen(false),
                onError: (err) => {
                  // code refusé : retour au champ du code
                  if (pickupError(err)) {
                    setOpen(false)
                    setCode('')
                    setTouched(false)
                  }
                },
              },
            )
          }
        />
      )}
    </>
  )
}
