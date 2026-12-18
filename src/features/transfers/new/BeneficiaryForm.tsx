// Bénéficiaire : identité, téléphone, mode de réception et ses coordonnées
import type { PayoutMethod, PayoutMethodOption } from '../../../api/types'
import { Choices } from '../../../components/forms/Choice'
import { Field, FieldGroup } from '../../../components/forms/Field'
import { PrefixInput, Select } from '../../../components/forms/inputs'
import { PAYOUT_METHOD } from '../../../utils/labels'
import type { TransferForm } from './newTransfer'

const DESCRIPTION: Record<PayoutMethod, string> = {
  BANK_TRANSFER: 'Sur le compte bancaire du bénéficiaire',
  CASH_PICKUP: 'En espèces dans un point partenaire',
  MOBILE_MONEY: 'Sur son portefeuille Mobile Money',
}

interface BeneficiaryFormProps {
  form: TransferForm
  set: <K extends keyof TransferForm>(key: K, value: TransferForm[K]) => void
  methods: PayoutMethodOption[]
  prefix: string
  errors: Record<string, string>
  disabled?: boolean
}

export function BeneficiaryForm({ form, set, methods, prefix, errors, disabled }: BeneficiaryFormProps) {
  const option = methods.find((m) => m.method === form.payoutMethod)
  const e = (key: string) => errors[`beneficiary.${key}`] ?? errors[`beneficiary.payoutDetails.${key}`]

  return (
    <>
      <div className="row2">
        <Field label="Nom complet" error={e('fullName')}>
          {(c) => (
            <input {...c} autoComplete="off" disabled={disabled} value={form.fullName} onChange={(ev) => set('fullName', ev.target.value)} />
          )}
        </Field>
        <Field label="Téléphone" error={e('phone')}>
          {(c) => (
            <PrefixInput
              {...c}
              prefix={prefix}
              type="tel"
              inputMode="tel"
              disabled={disabled}
              value={form.phone}
              onChange={(ev) => set('phone', ev.target.value)}
            />
          )}
        </Field>
      </div>

      <FieldGroup legend="Mode de réception" error={e('payoutMethod')}>
        <Choices
          name="payoutMethod"
          label="Mode de réception"
          disabled={disabled}
          value={form.payoutMethod}
          onChange={(v) => set('payoutMethod', v)}
          options={methods.map((m) => ({
            value: m.method,
            title: PAYOUT_METHOD[m.method],
            description: DESCRIPTION[m.method],
            comingSoon: m.availability !== 'AVAILABLE',
          }))}
        />
      </FieldGroup>

      {form.payoutMethod === 'BANK_TRANSFER' && (
        <div className="row2">
          <Field label="Banque" error={e('bankName')}>
            {(c) => <input {...c} value={form.bankName} disabled={disabled} onChange={(ev) => set('bankName', ev.target.value)} />}
          </Field>
          <Field label="Numéro de compte" error={e('accountNumber')}>
            {(c) => (
              <input
                {...c}
                className="mono"
                value={form.accountNumber}
                disabled={disabled}
                onChange={(ev) => set('accountNumber', ev.target.value)}
              />
            )}
          </Field>
        </div>
      )}

      {form.payoutMethod === 'CASH_PICKUP' && option && (
        <Field label="Point de retrait" error={e('payoutPointId')}>
          {(c) => (
            <Select {...c} value={form.payoutPointId} disabled={disabled} onChange={(ev) => set('payoutPointId', ev.target.value)}>
              <option value="">Choisir un point</option>
              {option.payoutPoints
                .filter((p) => p.active)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.city}
                  </option>
                ))}
            </Select>
          )}
        </Field>
      )}

      {form.payoutMethod === 'MOBILE_MONEY' && option && (
        <div className="row2">
          <Field label="Opérateur" error={e('operator')}>
            {(c) => (
              <Select {...c} value={form.operator} disabled={disabled} onChange={(ev) => set('operator', ev.target.value)}>
                <option value="">Choisir</option>
                {option.operators.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Numéro Mobile Money" error={e('walletPhone')}>
            {(c) => (
              <PrefixInput
                {...c}
                prefix={prefix}
                type="tel"
                disabled={disabled}
                value={form.walletPhone}
                onChange={(ev) => set('walletPhone', ev.target.value)}
              />
            )}
          </Field>
        </div>
      )}
    </>
  )
}
