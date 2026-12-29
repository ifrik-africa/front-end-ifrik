// Saisie de la demande pour un client vérifié : corridor, montant, motif, bénéficiaire, frais et total avant enregistrement
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useCounterQuote, useCreateRequest } from '../../../api/deskRequests'
import { ApiError, errorCode, errorMessage, fieldErrors } from '../../../api/errors'
import { keys } from '../../../api/keys'
import { useCorridors, useCountries, useCountryName, usePayoutMethods } from '../../../api/referentials'
import { Button } from '../../../components/actions/Button'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Field } from '../../../components/forms/Field'
import { FormSection, FormSheet } from '../../../components/forms/FormSection'
import { AmountInput, Select } from '../../../components/forms/inputs'
import { Sheet } from '../../../components/overlays/Sheet'
import { AmountSummary } from '../../../components/transfer/AmountSummary'
import { Controls, type Control } from '../../../components/transfer/Controls'
import { Grid } from '../../../layout/Page'
import { formatAmount, typedAmount } from '../../../utils/format'
import { newIdempotencyKey } from '../../../utils/idempotency'
import { useDebounced } from '../../../utils/useDebounced'
import { BeneficiaryForm } from '../../transfers/new/BeneficiaryForm'
import {
  amountInRange,
  amountOf,
  beneficiaryComplete,
  EMPTY_FORM,
  MAX_AMOUNT,
  MAX_PURPOSE,
  MIN_AMOUNT,
  MIN_PURPOSE,
  toRequest,
  type TransferForm,
} from '../../transfers/new/newTransfer'

interface RequestFormProps {
  clientId: string
  /** pays de l'agence : seul départ possible */
  originCountry: string
}

export function RequestForm({ clientId, originCountry }: RequestFormProps) {
  const [typed, setTyped] = useState<TransferForm>({ ...EMPTY_FORM, originCountry, destinationCountry: '' })
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey)
  const { data: allCorridors = [] } = useCorridors()
  const { data: countries = [] } = useCountries()
  const countryName = useCountryName()
  const create = useCreateRequest()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const corridors = allCorridors.filter((c) => c.active && c.originCountry === originCountry)
  const corridor = corridors.find((c) => c.destinationCountry === typed.destinationCountry) ?? corridors[0]
  const form = { ...typed, destinationCountry: corridor?.destinationCountry ?? '' }
  const { data: methods = [] } = usePayoutMethods(corridor?.id)
  const prefix = countries.find((c) => c.code === form.destinationCountry)?.phonePrefix ?? ''

  // devis demandé une fois la saisie du montant stabilisée
  const amount = amountOf(form)
  const settled = useDebounced(amount)
  const quoteReq =
    corridor && amountInRange(settled)
      ? { clientId, originCountry, destinationCountry: corridor.destinationCountry, amountXaf: settled as number }
      : null
  const quote = useCounterQuote(quoteReq)
  const freshQuote = quote.data && quote.data.amountXaf === amount ? quote.data : undefined

  const purpose = form.purpose.trim()
  const available = methods.find((m) => m.method === form.payoutMethod)?.availability === 'AVAILABLE'
  const errors = fieldErrors(create.error)

  function set<K extends keyof TransferForm>(key: K, value: TransferForm[K]) {
    setTyped((f) => ({ ...f, [key]: value }))
    if (create.error) create.reset()
  }

  const controls: Control[] = [
    {
      key: 'amount',
      label: amountInRange(amount) ? 'Montant dans les limites' : 'Montant à saisir',
      state: amount === null ? 'pending' : amountInRange(amount) ? 'ok' : 'bad',
    },
    {
      key: 'purpose',
      label: purpose.length >= MIN_PURPOSE ? 'Motif indiqué' : 'Motif à saisir',
      state: purpose.length >= MIN_PURPOSE ? 'ok' : 'pending',
    },
    {
      key: 'beneficiary',
      label: beneficiaryComplete(form) ? 'Bénéficiaire complet' : 'Bénéficiaire à compléter',
      state: beneficiaryComplete(form) ? 'ok' : 'pending',
    },
  ]
  if (form.payoutMethod && !available) {
    controls.push({ key: 'payout', label: 'Ce mode de réception arrive bientôt', state: 'bad' })
  }
  if (allCorridors.length > 0 && !corridor) {
    controls.push({ key: 'corridor', label: 'Aucun corridor ouvert au départ de votre pays', state: 'bad' })
  }

  let createError: string | undefined
  if (create.error) {
    const code = errorCode(create.error)
    if (code === 'QUOTE_CHANGED')
      createError = 'Les frais ont changé : annoncez le nouveau total au client, puis enregistrez.'
    else if (Object.keys(errors).length > 0) createError = 'Vérifiez les champs signalés.'
    else createError = errorMessage(create.error)
  }

  function submit() {
    if (!freshQuote || !quoteReq) return
    create.mutate(
      { body: { ...toRequest(form, freshQuote.totalXaf, prefix), purpose, clientId }, idempotencyKey },
      {
        onSuccess: (r) => navigate(`/guichet/demandes/${r.reference}`, { replace: true, state: { created: true } }),
        onError: (err) => {
          // nouvelle clé sauf coupure réseau (le même envoi peut alors être rejoué)
          if (!(err instanceof ApiError)) return
          setIdempotencyKey(newIdempotencyKey())
          if (err.problem.quote) {
            qc.setQueryData(
              keys.deskQuote(clientId, originCountry, quoteReq.destinationCountry, quoteReq.amountXaf),
              err.problem.quote,
            )
          }
        },
      },
    )
  }

  return (
    <Grid kind="new">
      <Sheet title="Formulaire de transfert">
        <FormSheet>
          <FormSection n={1} title="Montant et motif">
            <Field label="Corridor" help="Le départ est le pays de votre agence.">
              {(c) => (
                <Select
                  {...c}
                  value={form.destinationCountry}
                  onChange={(e) =>
                    // les coordonnées de réception dépendent du pays d'arrivée
                    setTyped((f) => ({
                      ...EMPTY_FORM,
                      originCountry,
                      destinationCountry: e.target.value,
                      amount: f.amount,
                      purpose: f.purpose,
                      fullName: f.fullName,
                    }))
                  }
                >
                  {corridors.map((o) => (
                    <option key={o.id} value={o.destinationCountry}>
                      {countryName(o.originCountry)} → {countryName(o.destinationCountry)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field
              label="Montant envoyé"
              help={`Entre ${formatAmount(MIN_AMOUNT)} et ${formatAmount(MAX_AMOUNT)} FCFA, hors frais.`}
              error={
                errors.amountXaf ??
                (amount !== null && !amountInRange(amount) ? 'Montant hors limites.' : undefined) ??
                (quote.error ? errorMessage(quote.error) : undefined)
              }
            >
              {(c) => (
                <AmountInput
                  {...c}
                  placeholder="0"
                  value={form.amount}
                  onChange={(e) => set('amount', typedAmount(e.target.value))}
                />
              )}
            </Field>
            <Field
              label="Motif du transfert"
              help="Le motif réel donné par le client : aide familiale, scolarité, soins, achat…"
              error={errors.purpose}
            >
              {(c) => (
                <input
                  {...c}
                  autoComplete="off"
                  maxLength={MAX_PURPOSE}
                  value={form.purpose}
                  onChange={(e) => set('purpose', e.target.value)}
                />
              )}
            </Field>
          </FormSection>
          <FormSection n={2} title="Bénéficiaire" last>
            <BeneficiaryForm form={form} set={set} methods={methods} prefix={prefix} errors={errors} />
          </FormSection>
        </FormSheet>
      </Sheet>

      <Sheet as="aside" title="Frais et total" className="summary">
        {freshQuote ? (
          <AmountSummary
            amountXaf={freshQuote.amountXaf}
            feeXaf={freshQuote.feeXaf}
            feeRateBp={freshQuote.feeRateBp}
            totalXaf={freshQuote.totalXaf}
            totalLabel="Total à encaisser"
          />
        ) : amountInRange(amount) && !quote.error ? (
          <SkeletonBlock lines={3} />
        ) : (
          <p className="sum__hint">Saisissez le montant pour connaître les frais.</p>
        )}
        <Controls items={controls} label="Contrôles avant enregistrement" />
        <Button
          variant="gold"
          size="block"
          icon="check"
          disabled={!freshQuote || controls.some((c) => c.state !== 'ok')}
          busy={create.isPending}
          onClick={submit}
        >
          Enregistrer la demande
        </Button>
        {createError && (
          <p className="summary__err" role="alert">
            {createError}
          </p>
        )}
      </Sheet>
    </Grid>
  )
}
