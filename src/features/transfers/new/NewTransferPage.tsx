// Envoyer de l'argent : sens, montant et devis, bénéficiaire, contrôles, création
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ApiError, errorCode, errorMessage, fieldErrors } from '../../../api/errors'
import { keys } from '../../../api/keys'
import { useMe } from '../../../api/me'
import { useCorridors, useCountries, useCountryName, usePayoutMethods } from '../../../api/referentials'
import { useCreateTransfer, useQuote } from '../../../api/transfers'
import type { TransferView } from '../../../api/types'
import { ButtonLink } from '../../../components/actions/Button'
import type { Control } from '../../../components/transfer/Controls'
import { Field } from '../../../components/forms/Field'
import { AmountInput } from '../../../components/forms/inputs'
import { FormSection, FormSheet } from '../../../components/forms/FormSection'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet } from '../../../components/overlays/Sheet'
import { Stepper } from '../../../components/navigation/Stepper'
import { Grid, Page } from '../../../layout/Page'
import { formatAmount } from '../../../utils/format'
import { newIdempotencyKey } from '../../../utils/idempotency'
import { useDebounced } from '../../../utils/useDebounced'
import { BeneficiaryForm } from './BeneficiaryForm'
import { DirectionPicker } from './DirectionPicker'
import {
  amountInRange,
  amountOf,
  beneficiaryComplete,
  EMPTY_FORM,
  MAX_AMOUNT,
  MIN_AMOUNT,
  toRequest,
  type TransferForm,
} from './newTransfer'
import { QuoteSummary } from './QuoteSummary'

const STEPS = ['Montant', 'Bénéficiaire', 'Vérification', 'Dépôt']

export function NewTransferPage() {
  const [form, setForm] = useState<TransferForm>(EMPTY_FORM)
  const [created, setCreated] = useState<TransferView | null>(null)
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey)
  const { data: me } = useMe()
  const { data: corridors = [] } = useCorridors()
  const { data: countries = [] } = useCountries()
  const countryName = useCountryName()
  const create = useCreateTransfer()
  const qc = useQueryClient()

  const corridor = corridors.find(
    (c) => c.active && c.originCountry === form.originCountry && c.destinationCountry === form.destinationCountry,
  )
  const { data: methods = [] } = usePayoutMethods(corridor?.id)
  const prefix = countries.find((c) => c.code === form.destinationCountry)?.phonePrefix ?? ''

  // devis demandé une fois la saisie du montant stabilisée
  const amount = amountOf(form)
  const settled = useDebounced(amount)
  const quoteReq =
    corridor && amountInRange(settled)
      ? { originCountry: form.originCountry, destinationCountry: form.destinationCountry, amountXaf: settled as number }
      : null
  const quote = useQuote(quoteReq)
  const freshQuote = quote.data && quote.data.amountXaf === amount ? quote.data : undefined

  const kycOk = me?.kycStatus === 'VALIDATED'
  const option = methods.find((m) => m.method === form.payoutMethod)
  const errors = fieldErrors(create.error)
  const locked = Boolean(created) || !kycOk

  function set<K extends keyof TransferForm>(key: K, value: TransferForm[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    if (create.error) create.reset()
  }

  function setDirection(origin: string, destination: string) {
    setForm((f) => ({
      ...EMPTY_FORM,
      amount: f.amount,
      fullName: f.fullName,
      phone: f.phone,
      originCountry: origin,
      destinationCountry: destination,
    }))
    create.reset()
  }

  const controls: Control[] = [
    {
      key: 'kyc',
      label: kycOk ? 'Identité vérifiée' : "Identité à vérifier avant d'envoyer",
      state: kycOk ? 'ok' : 'bad',
    },
    {
      key: 'corridor',
      label: corridor ? `Sens ${countryName(form.originCountry)} → ${countryName(form.destinationCountry)} ouvert` : "Ce sens n'est pas ouvert",
      state: corridor ? 'ok' : 'bad',
    },
    {
      key: 'amount',
      label:
        amount === null
          ? 'Montant à saisir'
          : amountInRange(amount)
            ? 'Montant dans les limites'
            : `Montant entre ${formatAmount(MIN_AMOUNT)} et ${formatAmount(MAX_AMOUNT)} XAF`,
      state: amount === null ? 'pending' : amountInRange(amount) ? 'ok' : 'bad',
    },
    {
      key: 'beneficiary',
      label: beneficiaryComplete(form) ? 'Bénéficiaire complet' : 'Bénéficiaire à compléter',
      state: beneficiaryComplete(form) ? 'ok' : 'pending',
    },
  ]
  if (option && option.availability !== 'AVAILABLE') {
    controls.push({ key: 'payout', label: 'Ce mode de réception arrive bientôt', state: 'bad' })
  }

  const canCreate = !created && controls.every((c) => c.state === 'ok') && Boolean(freshQuote)
  const step = created ? 3 : !amountInRange(amount) ? 0 : !beneficiaryComplete(form) ? 1 : 2

  let createError: string | undefined
  if (create.error) {
    const code = errorCode(create.error)
    if (code === 'QUOTE_CHANGED') createError = 'Les frais ont changé : vérifiez le nouveau total puis recréez le transfert.'
    else if (code === 'KYC_NOT_VALIDATED') createError = "Votre identité doit être vérifiée avant d'envoyer de l'argent."
    else if (Object.keys(errors).length > 0) createError = 'Vérifiez les champs signalés.'
    else createError = errorMessage(create.error)
  }

  function submit() {
    if (!freshQuote) return
    create.mutate(
      { body: toRequest(form, freshQuote.totalXaf, prefix), idempotencyKey },
      {
        onSuccess: setCreated,
        onError: (err) => {
          // nouvelle clé sauf coupure réseau (le même envoi peut alors être rejoué)
          if (err instanceof ApiError) setIdempotencyKey(newIdempotencyKey())
          if (err instanceof ApiError && err.problem.quote && quoteReq) {
            qc.setQueryData(keys.quote(quoteReq.originCountry, quoteReq.destinationCountry, quoteReq.amountXaf), err.problem.quote)
          }
        },
      },
    )
  }

  return (
    <Page>
      <PageHead title="Envoyer de l'argent" meta="Les frais affichés sont indicatifs ; le total est confirmé à la création." />
      <Stepper steps={STEPS} current={step} />

      {me && !kycOk && (
        <Notice
          tone="gold"
          title="Vérifiez votre identité pour envoyer de l'argent"
          actions={
            <ButtonLink to="/kyc" variant="primary" size="sm">
              Mon identité
            </ButtonLink>
          }
        >
          Vous pouvez consulter les frais dès maintenant ; la création sera possible une fois votre identité validée.
        </Notice>
      )}

      <Grid kind="new">
        <Sheet title="Nouveau transfert">
          <FormSheet>
            <FormSection n={1} title="Montant">
              <DirectionPicker
                corridors={corridors}
                origin={form.originCountry}
                destination={form.destinationCountry}
                countryName={countryName}
                onChange={setDirection}
              />
              <Field
                label="Montant envoyé"
                help={`Entre ${formatAmount(MIN_AMOUNT)} et ${formatAmount(MAX_AMOUNT)} XAF, hors frais.`}
                error={
                  errors.amountXaf ??
                  (amount !== null && !amountInRange(amount) ? 'Montant hors limites.' : undefined) ??
                  (quote.error && errorCode(quote.error) !== 'QUOTE_CHANGED' ? errorMessage(quote.error) : undefined)
                }
              >
                {(c) => (
                  <AmountInput
                    {...c}
                    value={form.amount}
                    disabled={Boolean(created)}
                    placeholder="0"
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 9)
                      set('amount', digits ? formatAmount(Number(digits)) : '')
                    }}
                  />
                )}
              </Field>
            </FormSection>

            <FormSection n={2} title="Bénéficiaire" last>
              <BeneficiaryForm form={form} set={set} methods={methods} prefix={prefix} errors={errors} disabled={Boolean(created)} />
            </FormSection>
          </FormSheet>
        </Sheet>

        <QuoteSummary
          quote={freshQuote}
          quoting={quote.isFetching || (amountInRange(amount) && settled !== amount)}
          controls={controls}
          canCreate={canCreate && !locked}
          creating={create.isPending}
          error={createError}
          created={created}
          onCreate={submit}
        />
      </Grid>
    </Page>
  )
}
