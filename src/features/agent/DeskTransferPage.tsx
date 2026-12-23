// Transfert IFRIK au guichet : recherche par référence, encaissement du dépôt (départ) ou paiement du retrait (arrivée)
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useCashIn, useCashOut, useDeskTransfer } from '../../api/desk'
import { ApiError, errorCode, errorMessage } from '../../api/errors'
import type { AgencyTransfer } from '../../api/types'
import { Button } from '../../components/actions/Button'
import { KeyValues } from '../../components/data/KeyValues'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Field } from '../../components/forms/Field'
import { Filters } from '../../components/forms/Filters'
import { PinInput } from '../../components/forms/PinInput'
import { PageHead } from '../../components/navigation/PageHead'
import { ConfirmDialog } from '../../components/overlays/ConfirmDialog'
import { Sheet } from '../../components/overlays/Sheet'
import { Stamp } from '../../components/status/Stamp'
import { StatusChip } from '../../components/status/Status'
import { CustodyActions } from '../../components/transfer/CustodyChain'
import { Page } from '../../layout/Page'
import { formatStamp, formatXaf } from '../../utils/format'
import '../transfers/deposit/DepositInstructions.css'
import '../transfers/new/QuoteSummary.css'
import './Desk.css'

function ReferenceSearch({ initial, onSearch }: { initial: string; onSearch: (ref: string) => void }) {
  const [value, setValue] = useState(initial)
  return (
    <Filters onSubmit={() => value.trim() && onSearch(value.trim().toUpperCase())}>
      <Field label="Référence du transfert" small className="field--grow">
        {(c) => (
          <input
            {...c}
            className="mono"
            autoComplete="off"
            placeholder="IFK-…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        )}
      </Field>
      <Button type="submit" variant="primary" icon="search">
        Rechercher
      </Button>
    </Filters>
  )
}

/** message d'un code de retrait refusé */
function pickupError(err: unknown): string | undefined {
  const code = errorCode(err)
  if (code === 'INVALID_PICKUP_CODE') return 'Code incorrect. Après 5 erreurs, le retrait est bloqué.'
  if (code === 'PICKUP_CODE_LOCKED') return 'Trop de codes faux : retrait bloqué. Le client doit contacter IFRIK.'
  return undefined
}

function CashIn({ t }: { t: AgencyTransfer }) {
  const cashIn = useCashIn()
  const [open, setOpen] = useState(false)

  if (cashIn.isSuccess) {
    return (
      <div className="issued desk-done" role="status">
        <Stamp size="md" title="Encaissé" sub={t.reference} date={formatStamp(new Date().toISOString())} tone="green" landing />
        <p>Dépôt confirmé : le transfert part vers le bénéficiaire. L'expéditeur est prévenu sur son téléphone.</p>
      </div>
    )
  }

  return (
    <>
      <div className="sheet__body">
        <div className="amount-due">
          <span>À encaisser en espèces</span>
          <strong className="mono">{formatXaf(t.cashXaf)}</strong>
          <small>Montant envoyé et frais compris. Le même montant est débité de votre solde UV.</small>
        </div>
      </div>
      <CustodyActions text="Comptez les espèces avant de confirmer : l'opération ne peut pas être annulée.">
        <Button variant="gold" icon="cash" onClick={() => setOpen(true)}>
          Confirmer l'encaissement
        </Button>
      </CustodyActions>
      {open && (
        <ConfirmDialog
          title="Confirmer l'encaissement"
          description={`Vous avez reçu ${formatXaf(t.cashXaf)} en espèces pour le transfert ${t.reference}.`}
          confirmLabel="J'ai reçu les espèces"
          variant="gold"
          busy={cashIn.isPending}
          error={cashIn.error}
          onClose={() => {
            setOpen(false)
            cashIn.reset()
          }}
          onConfirm={() => cashIn.mutate({ reference: t.reference, version: t.version }, { onSuccess: () => setOpen(false) })}
        />
      )}
    </>
  )
}

function CashOut({ t }: { t: AgencyTransfer }) {
  const cashOut = useCashOut()
  const [code, setCode] = useState('')
  const [touched, setTouched] = useState(false)
  const [open, setOpen] = useState(false)
  const codeError = (touched && code.length !== 8 ? 'Le code contient 8 chiffres.' : undefined) ?? pickupError(cashOut.error)

  if (cashOut.isSuccess) {
    return (
      <div className="issued desk-done" role="status">
        <Stamp size="md" title="Payé" sub={t.reference} date={formatStamp(new Date().toISOString())} tone="green" landing />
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
        <Field label="Code de retrait" help="Les 8 chiffres reçus par l'expéditeur." error={codeError} className="field--grow">
          {(c) => <PinInput {...c} length={8} value={code} onChange={setCode} placeholder="••••••••" />}
        </Field>
        <Button type="submit" variant="gold" icon="payout">
          Payer
        </Button>
      </Filters>
      {open && (
        <ConfirmDialog
          title="Payer le bénéficiaire"
          description={`Pièce d'identité de ${t.beneficiaryFullName} vérifiée ? Vous remettez ${formatXaf(t.cashXaf)} en espèces.`}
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

export function DeskTransferPage() {
  const [params, setParams] = useSearchParams()
  const reference = (params.get('ref') ?? '').trim().toUpperCase()
  const { data: t, error, isLoading } = useDeskTransfer(reference)
  const notFound = error instanceof ApiError && error.status === 404

  return (
    <Page narrow>
      <PageHead
        title="Transferts en espèces"
        meta="Encaisser le dépôt d'un expéditeur au départ, ou payer un bénéficiaire à l'arrivée."
      />

      <Sheet title="Rechercher un transfert" hint="Référence donnée par le client">
        <ReferenceSearch key={reference} initial={reference} onSearch={(ref) => setParams({ ref })} />
      </Sheet>

      {!reference && <Empty title="Saisissez une référence pour commencer" icon="search" />}
      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={3} />
        </Sheet>
      )}
      {notFound && (
        <Notice tone="amber" live title="Rien à faire au guichet">
          {errorMessage(error)} Vérifiez la référence, le pays et l'état du transfert.
        </Notice>
      )}
      {error && !notFound && (
        <Notice tone="red" live title="Recherche impossible">
          {errorMessage(error)}
        </Notice>
      )}

      {t && (
        <Sheet
          key={t.reference}
          title={t.operation === 'CASH_OUT' ? 'Retrait à payer' : 'Dépôt à encaisser'}
          aside={<StatusChip status={t.status} />}
        >
          <KeyValues
            items={[
              { label: 'Référence', value: <span className="mono">{t.reference}</span> },
              {
                label: 'Opération',
                value: t.operation === 'CASH_OUT' ? 'Retrait en espèces (arrivée)' : 'Dépôt en espèces (départ)',
              },
              ...(t.beneficiaryFullName ? [{ label: 'Bénéficiaire', value: t.beneficiaryFullName }] : []),
            ]}
          />
          {t.operation === 'CASH_OUT' ? <CashOut t={t} /> : <CashIn t={t} />}
        </Sheet>
      )}
    </Page>
  )
}
