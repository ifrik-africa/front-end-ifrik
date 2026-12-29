// Modification d'un barème (admin) : limites, frais, taxe, commissions ; taux saisis en pourcentage
import { useState } from 'react'
import { errorCode, errorMessage, fieldErrors } from '../../../api/errors'
import { useUpdateTariff } from '../../../api/tariffs'
import type { Tariff } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { Notice } from '../../../components/feedback/Notice'
import { useToast } from '../../../components/feedback/useToast'
import { Field } from '../../../components/forms/Field'
import { SuffixInput } from '../../../components/forms/inputs'
import { Dialog } from '../../../components/overlays/Dialog'
import { formatAmount, parseAmount, typedAmount } from '../../../utils/format'
import { countryLabel, UV_OPERATION } from '../../../utils/labels'

/** 150 → « 1,5 » */
function toPercent(bp: number): string {
  return String(bp / 100).replace('.', ',')
}

/** « 1,5 » → 150 ; null si invalide */
function toBp(value: string): number | null {
  const n = Number(value.trim().replace(',', '.'))
  return value.trim() === '' || Number.isNaN(n) || n < 0 || n > 100 ? null : Math.round(n * 100)
}

type Amounts = 'minAmountXaf' | 'maxAmountXaf' | 'feeMinXaf' | 'feeMaxXaf' | 'taxFlatXaf'
type Rates = 'feeRateBp' | 'taxRateBp' | 'agentCommissionBp' | 'superPartnerCommissionBp'

export function TariffDialog({ tariff, onClose }: { tariff: Tariff; onClose: () => void }) {
  const [amounts, setAmounts] = useState<Record<Amounts, string>>({
    minAmountXaf: formatAmount(tariff.minAmountXaf),
    maxAmountXaf: formatAmount(tariff.maxAmountXaf),
    feeMinXaf: formatAmount(tariff.feeMinXaf),
    feeMaxXaf: formatAmount(tariff.feeMaxXaf),
    taxFlatXaf: formatAmount(tariff.taxFlatXaf),
  })
  const [rates, setRates] = useState<Record<Rates, string>>({
    feeRateBp: toPercent(tariff.feeRateBp),
    taxRateBp: toPercent(tariff.taxRateBp),
    agentCommissionBp: toPercent(tariff.agentCommissionBp),
    superPartnerCommissionBp: toPercent(tariff.superPartnerCommissionBp),
  })
  const [touched, setTouched] = useState(false)
  const mutation = useUpdateTariff()
  const toast = useToast()

  const a = (k: Amounts) => parseAmount(amounts[k])
  const r = (k: Rates) => toBp(rates[k])
  const api = fieldErrors(mutation.error)
  const local: Partial<Record<Amounts | Rates, string>> = {}
  if (touched) {
    if (!a('minAmountXaf')) local.minAmountXaf = 'Au moins 1 FCFA.'
    if ((a('maxAmountXaf') ?? 0) < (a('minAmountXaf') ?? 0)) local.maxAmountXaf = 'Au moins le minimum.'
    if ((a('feeMaxXaf') ?? 0) < (a('feeMinXaf') ?? 0)) local.feeMaxXaf = 'Au moins les frais minimum.'
    for (const k of ['feeRateBp', 'taxRateBp', 'agentCommissionBp', 'superPartnerCommissionBp'] as Rates[]) {
      if (r(k) === null) local[k] = 'Entre 0 et 100 %.'
    }
  }
  const err = (k: Amounts | Rates) => local[k] ?? api[k]
  const global = Boolean(mutation.error) && Object.keys(api).length === 0

  function submit() {
    setTouched(true)
    const values = {
      minAmountXaf: a('minAmountXaf'),
      maxAmountXaf: a('maxAmountXaf'),
      feeMinXaf: a('feeMinXaf') ?? 0,
      feeMaxXaf: a('feeMaxXaf') ?? 0,
      taxFlatXaf: a('taxFlatXaf') ?? 0,
      feeRateBp: r('feeRateBp'),
      taxRateBp: r('taxRateBp'),
      agentCommissionBp: r('agentCommissionBp'),
      superPartnerCommissionBp: r('superPartnerCommissionBp'),
    }
    if (
      !values.minAmountXaf ||
      values.maxAmountXaf === null ||
      values.maxAmountXaf < values.minAmountXaf ||
      values.feeMaxXaf < values.feeMinXaf ||
      values.feeRateBp === null ||
      values.taxRateBp === null ||
      values.agentCommissionBp === null ||
      values.superPartnerCommissionBp === null
    )
      return
    mutation.mutate(
      {
        id: tariff.id,
        version: tariff.version,
        minAmountXaf: values.minAmountXaf,
        maxAmountXaf: values.maxAmountXaf,
        feeRateBp: values.feeRateBp,
        feeMinXaf: values.feeMinXaf,
        feeMaxXaf: values.feeMaxXaf,
        taxRateBp: values.taxRateBp,
        taxFlatXaf: values.taxFlatXaf,
        agentCommissionBp: values.agentCommissionBp,
        superPartnerCommissionBp: values.superPartnerCommissionBp,
      },
      {
        onSuccess: () => {
          toast.show('Barème enregistré.', 'ok')
          onClose()
        },
      },
    )
  }

  const amount = (k: Amounts, label: string) => (
    <Field label={label} error={err(k)} small>
      {(c) => (
        <SuffixInput
          {...c}
          suffix="FCFA"
          inputMode="numeric"
          autoComplete="off"
          value={amounts[k]}
          onChange={(e) => setAmounts((v) => ({ ...v, [k]: typedAmount(e.target.value) }))}
        />
      )}
    </Field>
  )
  const rate = (k: Rates, label: string) => (
    <Field label={label} error={err(k)} small>
      {(c) => (
        <SuffixInput
          {...c}
          suffix="%"
          inputMode="decimal"
          value={rates[k]}
          onChange={(e) => setRates((v) => ({ ...v, [k]: e.target.value }))}
        />
      )}
    </Field>
  )

  return (
    <Dialog
      title={`${UV_OPERATION[tariff.type]} · ${countryLabel(tariff.country)}`}
      description="S'applique aux prochaines opérations. Les commissions sont une part du montant de l'opération."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Annuler
          </Button>
          <Button type="submit" variant="primary" busy={mutation.isPending}>
            Enregistrer
          </Button>
        </>
      }
    >
      {global && (
        <Notice tone="red" live title="Enregistrement impossible">
          {errorCode(mutation.error) === 'VERSION_CONFLICT' ? 'Le barème a changé entre-temps : rouvrez-le.' : errorMessage(mutation.error)}
        </Notice>
      )}
      <div className="row2">
        {amount('minAmountXaf', 'Montant minimum')}
        {amount('maxAmountXaf', 'Montant maximum')}
      </div>
      <div className="row2">
        {rate('feeRateBp', 'Frais')}
        {rate('taxRateBp', 'Taxe')}
      </div>
      <div className="row2">
        {amount('feeMinXaf', 'Frais minimum')}
        {amount('feeMaxXaf', 'Frais maximum')}
      </div>
      {amount('taxFlatXaf', 'Taxe fixe, ajoutée au taux')}
      <div className="row2">
        {rate('agentCommissionBp', 'Commission agent')}
        {rate('superPartnerCommissionBp', 'Commission super partenaire')}
      </div>
    </Dialog>
  )
}
