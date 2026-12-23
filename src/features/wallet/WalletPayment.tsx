// Envoyer à un proche ou payer un marchand : destinataire vérifié (nom affiché), puis confirmation par code PIN
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, errorCode, errorMessage, fieldErrors } from '../../api/errors'
import { usePaymentQuote, usePayMerchant, useTransferQuote, useWallet, useWalletTransfer } from '../../api/wallet'
import { Button } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { Field } from '../../components/forms/Field'
import { FormSection, FormSheet } from '../../components/forms/FormSection'
import { AmountInput } from '../../components/forms/inputs'
import { ChargeSummary } from '../../components/ledger/ChargeSummary'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { useToast } from '../../components/feedback/useToast'
import { Parties } from '../../components/transfer/Parties'
import { Grid, Page } from '../../layout/Page'
import { formatXaf, parseAmount, typedAmount } from '../../utils/format'
import { newIdempotencyKey } from '../../utils/idempotency'
import { PinDialog } from './PinDialog'

type Kind = 'p2p' | 'merchant'

const TEXT = {
  p2p: {
    title: "Envoyer de l'argent",
    meta: 'Vers un autre portefeuille IFRIK de votre pays.',
    who: 'Destinataire',
    target: 'Téléphone du destinataire',
    help: "Avec l'indicatif, ex. +235 66 00 00 00",
    field: 'phone',
    confirm: 'Envoyer',
    done: 'Argent envoyé.',
  },
  merchant: {
    title: 'Payer un marchand',
    meta: 'Un commerce ou une facture, avec son code marchand.',
    who: 'Marchand',
    target: 'Code marchand',
    help: 'Affiché chez le marchand ou sur la facture.',
    field: 'merchantCode',
    confirm: 'Payer',
    done: 'Paiement effectué.',
  },
}

export function WalletPayment({ kind }: { kind: Kind }) {
  const text = TEXT[kind]
  const navigate = useNavigate()
  const toast = useToast()
  const { data: wallet } = useWallet()
  const [target, setTarget] = useState('')
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [touched, setTouched] = useState(false)
  const [quotedFor, setQuotedFor] = useState<string | null>(null)
  const [pinOpen, setPinOpen] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey)
  const transferQuote = useTransferQuote()
  const paymentQuote = usePaymentQuote()
  const transfer = useWalletTransfer()
  const payment = usePayMerchant()
  const quote = kind === 'p2p' ? transferQuote : paymentQuote
  const pay = kind === 'p2p' ? transfer : payment

  const amountXaf = parseAmount(amount)
  const cleanTarget = kind === 'p2p' ? target.replace(/\s/g, '') : target.trim()
  const inputs = `${cleanTarget}|${amountXaf ?? ''}|${reference.trim()}`
  // devis valable tant que la saisie n'a pas changé
  const current = quote.data && quotedFor === inputs ? quote.data : undefined
  const insufficient = Boolean(current && wallet && wallet.balanceXaf < current.totalXaf)

  const apiErrors = fieldErrors(quote.error)
  const code = errorCode(quote.error)
  const targetError =
    (touched && !cleanTarget ? `${text.target} obligatoire.` : undefined) ??
    apiErrors[text.field] ??
    (code === 'RESOURCE_NOT_FOUND' ? errorMessage(quote.error) : undefined)
  const amountError =
    (touched && !amountXaf ? 'Indiquez un montant.' : undefined) ??
    apiErrors.amountXaf ??
    (code === 'AMOUNT_OUT_OF_RANGE' ? errorMessage(quote.error) : undefined)
  const globalError = quote.error && !targetError && !amountError ? errorMessage(quote.error) : null

  function check(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!cleanTarget || !amountXaf) return
    // nouvelle vérification : nouvelle clé pour l'opération qui suivra
    setIdempotencyKey(newIdempotencyKey())
    const onSuccess = () => setQuotedFor(inputs)
    if (kind === 'p2p') transferQuote.mutate({ phone: cleanTarget, amountXaf }, { onSuccess })
    else paymentQuote.mutate({ merchantCode: cleanTarget, amountXaf }, { onSuccess })
  }

  function confirm(pin: string) {
    if (!amountXaf) return
    const options = {
      onSuccess: () => {
        toast.show(text.done, 'ok')
        navigate('/portefeuille')
      },
      onError: (err: unknown) => {
        // nouvelle clé sauf coupure réseau (la même opération peut alors être rejouée)
        if (err instanceof ApiError) setIdempotencyKey(newIdempotencyKey())
      },
    }
    if (kind === 'p2p') transfer.mutate({ body: { phone: cleanTarget, amountXaf, pin }, idempotencyKey }, options)
    else
      payment.mutate(
        { body: { merchantCode: cleanTarget, amountXaf, reference: reference.trim() || undefined, pin }, idempotencyKey },
        options,
      )
  }

  return (
    <Page>
      <PageHead title={text.title} meta={text.meta} back={{ to: '/portefeuille', label: 'Mon portefeuille' }} />

      {wallet && (wallet.status !== 'ACTIVE' || wallet.pinStatus !== 'SET') && (
        <Notice tone="red" title="Opération impossible pour le moment">
          Votre portefeuille est suspendu ou votre code PIN n'est pas utilisable. Consultez votre portefeuille.
        </Notice>
      )}

      <Grid kind="new">
        <Sheet title={kind === 'p2p' ? 'Nouvel envoi' : 'Nouveau paiement'}>
          <form onSubmit={check} noValidate>
            <FormSheet>
              <FormSection n={1} title={text.who}>
                <Field label={text.target} help={text.help} error={targetError}>
                  {(c) =>
                    kind === 'p2p' ? (
                      <input {...c} type="tel" autoComplete="off" value={target} onChange={(e) => setTarget(e.target.value)} />
                    ) : (
                      <input
                        {...c}
                        className="mono"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={10}
                        value={target}
                        onChange={(e) => setTarget(e.target.value)}
                      />
                    )
                  }
                </Field>
                {kind === 'merchant' && (
                  <Field label="Référence de la facture" optional error={fieldErrors(payment.error).reference}>
                    {(c) => <input {...c} maxLength={80} value={reference} onChange={(e) => setReference(e.target.value)} />}
                  </Field>
                )}
              </FormSection>
              <FormSection n={2} title="Montant" last>
                <Field label="Montant" error={amountError}>
                  {(c) => (
                    <AmountInput
                      {...c}
                      placeholder="0"
                      value={amount}
                      onChange={(e) => setAmount(typedAmount(e.target.value))}
                    />
                  )}
                </Field>
                {globalError && (
                  <Notice tone="red" live title="Vérification impossible">
                    {globalError}
                  </Notice>
                )}
                <Button type="submit" variant="primary" icon="search" busy={quote.isPending}>
                  Vérifier {kind === 'p2p' ? 'le destinataire' : 'le marchand'}
                </Button>
              </FormSection>
            </FormSheet>
          </form>
        </Sheet>

        <Sheet as="aside" title="Récapitulatif" className="summary">
          {current ? (
            <>
              <Parties items={[{ role: text.who, name: current.recipientName, lines: [cleanTarget] }]} />
              <ChargeSummary
                amountXaf={current.amountXaf}
                feeXaf={current.feeXaf}
                taxXaf={current.taxXaf}
                totalXaf={current.totalXaf}
              />
              {wallet && <p className="sum__hint">Solde disponible : {formatXaf(wallet.balanceXaf)}</p>}
              <Button
                variant="gold"
                size="block"
                icon="lock"
                disabled={insufficient || wallet?.status !== 'ACTIVE' || wallet?.pinStatus !== 'SET'}
                onClick={() => setPinOpen(true)}
              >
                {text.confirm} {formatXaf(current.amountXaf)}
              </Button>
              {insufficient && (
                <p className="summary__err" role="alert">
                  Solde insuffisant pour cette opération.
                </p>
              )}
            </>
          ) : (
            <p className="sum__hint">
              Vérifiez d'abord {kind === 'p2p' ? 'le destinataire' : 'le marchand'} : son nom et le total s'affichent ici
              avant de confirmer.
            </p>
          )}
        </Sheet>
      </Grid>

      {pinOpen && current && (
        <PinDialog
          title={kind === 'p2p' ? "Confirmer l'envoi" : 'Confirmer le paiement'}
          description={`${current.recipientName} reçoit ${formatXaf(current.amountXaf)}. Total débité : ${formatXaf(current.totalXaf)}.`}
          confirmLabel={text.confirm}
          busy={pay.isPending}
          error={pay.error}
          onClose={() => {
            setPinOpen(false)
            pay.reset()
          }}
          onConfirm={confirm}
        />
      )}
    </Page>
  )
}
