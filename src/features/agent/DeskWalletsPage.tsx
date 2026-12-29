// Portefeuilles des clients au guichet : dépôt d'espèces (crédité tout de suite)
// ou retrait (confirmé par le client sur son téléphone avec son code PIN)
import { useState, type FormEvent } from 'react'
import { useDeskWithdrawals, useLookupHolder, useProposeWithdrawal, useWalletDeposit } from '../../api/desk'
import { ApiError, errorCode, errorMessage, fieldErrors } from '../../api/errors'
import { Button } from '../../components/actions/Button'
import { Row, Table, WhoCell } from '../../components/data/Table'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/useToast'
import { Field } from '../../components/forms/Field'
import { FormSection, FormSheet } from '../../components/forms/FormSection'
import { AmountInput } from '../../components/forms/inputs'
import { Segmented } from '../../components/forms/Segmented'
import { PageHead } from '../../components/navigation/PageHead'
import { Pager } from '../../components/navigation/Pager'
import { ConfirmDialog } from '../../components/overlays/ConfirmDialog'
import { Sheet } from '../../components/overlays/Sheet'
import { Stamp } from '../../components/status/Stamp'
import { StatusChip } from '../../components/status/Status'
import { Parties } from '../../components/transfer/Parties'
import { Grid, Page } from '../../layout/Page'
import { formatAmount, formatStamp, formatTime, formatXaf, parseAmount, typedAmount } from '../../utils/format'
import { newIdempotencyKey } from '../../utils/idempotency'

type Op = 'deposit' | 'withdrawal'

function WalletOperation({ op, onDone }: { op: Op; onDone: () => void }) {
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [touched, setTouched] = useState(false)
  // montant contrôlé seulement une fois le client vérifié
  const [tried, setTried] = useState(false)
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState(newIdempotencyKey)
  const lookup = useLookupHolder()
  const deposit = useWalletDeposit()
  const withdrawal = useProposeWithdrawal()
  const toast = useToast()
  const action = op === 'deposit' ? deposit : withdrawal

  const cleanPhone = phone.replace(/\s/g, '')
  const amountXaf = parseAmount(amount)
  // titulaire vérifié pour le numéro saisi
  const holder = lookup.data && lookup.variables === cleanPhone ? lookup.data.holderName : null
  const phoneError =
    (touched && !cleanPhone ? 'Indiquez le téléphone du client.' : undefined) ??
    fieldErrors(lookup.error).phone ??
    (errorCode(lookup.error) === 'RESOURCE_NOT_FOUND'
      ? 'Aucun portefeuille IFRIK pour ce numéro dans votre pays.'
      : undefined)
  const amountError = (tried && !amountXaf ? 'Indiquez un montant.' : undefined) ?? fieldErrors(action.error).amountXaf

  function check(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!cleanPhone) return
    if (!holder) {
      lookup.mutate(cleanPhone)
      return
    }
    setTried(true)
    if (amountXaf) setOpen(true)
  }

  function confirm() {
    if (!amountXaf) return
    const body = { phone: cleanPhone, amountXaf }
    const onError = (err: unknown) => {
      if (err instanceof ApiError) setKey(newIdempotencyKey())
    }
    if (op === 'deposit') {
      deposit.mutate(
        { body, idempotencyKey: key },
        {
          onSuccess: (r) => {
            setOpen(false)
            toast.show(`${formatXaf(r.amountXaf)} déposés pour ${r.holderName}`, 'ok')
          },
          onError,
        },
      )
    } else {
      withdrawal.mutate(body, { onSuccess: () => setOpen(false), onError })
    }
  }

  if (deposit.isSuccess) {
    return (
      <div className="issued issued--end" role="status">
        <Stamp
          size="md"
          title="Déposé"
          sub={formatXaf(deposit.data.amountXaf)}
          date={formatStamp(new Date().toISOString())}
          tone="green"
          landing
        />
        <p>Le portefeuille de {deposit.data.holderName} est crédité. Le même montant est débité de votre solde UV.</p>
        <div className="issued__actions">
          <Button variant="primary" onClick={onDone}>
            Nouvelle opération
          </Button>
        </div>
      </div>
    )
  }

  if (withdrawal.isSuccess) {
    return (
      <div className="issued issued--end" role="status">
        <Stamp
          size="md"
          title="Proposé"
          sub={formatXaf(withdrawal.data.amountXaf)}
          date={formatStamp(withdrawal.data.createdAt)}
          tone="gold"
          landing
        />
        <p>
          {withdrawal.data.clientName} doit confirmer sur son téléphone avant {formatTime(withdrawal.data.expiresAt)}.
          Ne remettez les espèces qu'après sa confirmation.
        </p>
        <div className="issued__actions">
          <Button variant="primary" onClick={onDone}>
            Nouvelle opération
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <form onSubmit={check} noValidate>
        <FormSheet>
          <FormSection n={1} title="Client">
            <Field label="Téléphone du client" help="Avec l'indicatif, ex. +237 6 90 00 00 00" error={phoneError}>
              {(c) => (
                <input
                  {...c}
                  type="tel"
                  autoComplete="off"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    lookup.reset()
                  }}
                />
              )}
            </Field>
            {holder && (
              <Parties
                items={[
                  {
                    role: 'Titulaire du portefeuille',
                    name: holder,
                    lines: [cleanPhone],
                  },
                ]}
              />
            )}
            {lookup.error && !phoneError && (
              <Notice tone="red" live title="Vérification impossible">
                {errorMessage(lookup.error)}
              </Notice>
            )}
          </FormSection>
          <FormSection n={2} title="Montant" last>
            <Field
              label={op === 'deposit' ? 'Espèces reçues' : 'Espèces à remettre'}
              help={
                !holder
                  ? 'Vérifiez d’abord le client : le montant se saisit ensuite.'
                  : op === 'withdrawal'
                    ? 'Les frais sont débités du portefeuille du client.'
                    : undefined
              }
              error={amountError}
            >
              {(c) => (
                <AmountInput
                  {...c}
                  placeholder="0"
                  disabled={!holder}
                  value={amount}
                  onChange={(e) => setAmount(typedAmount(e.target.value))}
                />
              )}
            </Field>
            <Button
              type="submit"
              variant={holder ? 'gold' : 'primary'}
              size="block"
              icon={holder ? 'cash' : 'search'}
              busy={lookup.isPending}
            >
              {!holder ? 'Vérifier le client' : op === 'deposit' ? 'Déposer' : 'Proposer le retrait'}
            </Button>
          </FormSection>
        </FormSheet>
      </form>

      {open && holder && amountXaf && (
        <ConfirmDialog
          title={op === 'deposit' ? 'Confirmer le dépôt' : 'Proposer le retrait'}
          description={
            op === 'deposit'
              ? `Le portefeuille de ${holder} est crédité de ${formatXaf(amountXaf)} dès votre confirmation.`
              : `${holder} va recevoir une demande de confirmation pour un retrait de ${formatXaf(amountXaf)}.`
          }
          confirmLabel={op === 'deposit' ? 'Confirmer le dépôt' : 'Envoyer la demande'}
          variant="gold"
          busy={action.isPending}
          error={action.error && !fieldErrors(action.error).amountXaf ? action.error : undefined}
          onClose={() => {
            setOpen(false)
            action.reset()
          }}
          onConfirm={confirm}
        />
      )}
    </>
  )
}

function DeskWithdrawals() {
  const [page, setPage] = useState(0)
  const { data, error, isLoading } = useDeskWithdrawals(page)

  if (error) {
    return (
      <div className="sheet__body">
        <Notice tone="red" live title="Liste indisponible">
          {errorMessage(error)}
        </Notice>
      </div>
    )
  }
  if (isLoading || !data) return <SkeletonBlock lines={3} />
  if (data.items.length === 0) return <Empty title="Aucun retrait proposé" icon="wallet" />

  return (
    <>
      <Table
        caption="Retraits proposés"
        head={
          <>
            <th>Client</th>
            <th className="amt">Espèces</th>
            <th>Statut</th>
          </>
        }
      >
        {data.items.map((w) => (
          <Row key={w.id}>
            <WhoCell main={w.clientName} sub={w.clientPhone} />
            <td className="amt" data-label="Espèces">
              {formatAmount(w.amountXaf)}
            </td>
            <WhoCell
              corner
              main={<StatusChip kind="withdrawal" status={w.status} />}
              sub={
                w.status === 'PENDING'
                  ? `jusqu'à ${formatTime(w.expiresAt)}`
                  : w.status === 'CONFIRMED'
                    ? 'Remettez les espèces'
                    : formatTime(w.decidedAt ?? w.expiresAt)
              }
            />
          </Row>
        ))}
      </Table>
      <Pager
        page={data.page}
        totalPages={data.totalPages}
        totalElements={data.totalElements}
        size={data.size}
        onPage={setPage}
      />
    </>
  )
}

export function DeskWalletsPage() {
  const [op, setOp] = useState<Op>('deposit')
  // nouvelle clé : formulaire remis à zéro
  const [round, setRound] = useState(0)

  return (
    <Page>
      <PageHead
        title="Portefeuilles clients"
        meta="Dépôt et retrait d'espèces sur le portefeuille IFRIK d'un client de votre pays."
      />
      <Grid kind="new">
        <Sheet
          title={op === 'deposit' ? 'Dépôt d’espèces' : 'Retrait d’espèces'}
          aside={
            <Segmented<Op>
              label="Type d'opération"
              value={op}
              onChange={setOp}
              options={[
                { value: 'deposit', label: 'Dépôt' },
                { value: 'withdrawal', label: 'Retrait' },
              ]}
            />
          }
        >
          <WalletOperation key={`${op}-${round}`} op={op} onDone={() => setRound((r) => r + 1)} />
        </Sheet>
        <Sheet as="aside" title="Retraits proposés" hint="Mis à jour toutes les 10 secondes">
          <DeskWithdrawals />
        </Sheet>
      </Grid>
    </Page>
  )
}
