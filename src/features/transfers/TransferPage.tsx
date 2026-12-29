// Suivi d'un transfert par le client : étapes, dépôt à faire (justificatif, portefeuille, agent), code de retrait,
// justificatifs, chronologie, annulation
import { useState } from 'react'
import { useParams } from 'react-router'
import { errorCode, errorMessage } from '../../api/errors'
import { useCountryName } from '../../api/referentials'
import { useCancelMyTransfer, useDepositInstructions, useMyTransfer } from '../../api/transfers'
import { AmountSummary } from '../../components/transfer/AmountSummary'
import { Button, ButtonLink } from '../../components/actions/Button'
import { CustodyActions, CustodyChain } from '../../components/transfer/CustodyChain'
import { ReasonDialog } from '../../components/overlays/ReasonDialog'
import { DocList } from '../../components/documents/DocList'
import { FormSection, FormSheet } from '../../components/forms/FormSection'
import { Journal } from '../../components/status/Journal'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Parties } from '../../components/transfer/Parties'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { MiniStamp } from '../../components/status/Stamp'
import { StatusPill } from '../../components/status/Status'
import { useToast } from '../../components/feedback/useToast'
import { Column, Grid, Page, Side } from '../../layout/Page'
import { formatDateTime, formatLocalDate } from '../../utils/format'
import { actorLabel, PROOF_STATUS, timelineLabel } from '../../utils/labels'
import { DepositInstructions } from './deposit/DepositInstructions'
import { DepositProofForm } from './deposit/DepositProofForm'
import { PayWithWallet } from './deposit/PayWithWallet'
import { PickupCode } from './PickupCode'
import { custodySteps } from './shared/custody'
import { payoutLines } from './shared/payout'

export function TransferPage() {
  const { id = '' } = useParams()
  const { data: t, error, isLoading } = useMyTransfer(id)
  const needsDeposit = Boolean(t?.availableActions.includes('SUBMIT_PROOF'))
  const instructions = useDepositInstructions(id, needsDeposit)
  const cancel = useCancelMyTransfer(id)
  const countryName = useCountryName()
  const toast = useToast()
  const [cancelling, setCancelling] = useState(false)
  const back = { to: '/transferts', label: 'Mes transferts' }

  if (isLoading) {
    return (
      <Page>
        <PageHead title="Transfert" back={back} />
        <Sheet>
          <SkeletonBlock lines={8} />
        </Sheet>
      </Page>
    )
  }
  if (error || !t) {
    return (
      <Page>
        <PageHead title="Transfert" back={back} />
        <Notice tone="red" live title="Transfert introuvable">
          {errorMessage(error)}
        </Notice>
      </Page>
    )
  }

  const canCancel = t.availableActions.includes('CANCEL')
  const walletPay = t.availableActions.includes('WALLET_PAY')
  const refused = t.depositProofs.filter((p) => p.status === 'REFUSED').at(-1)

  return (
    <Page>
      <PageHead
        back={back}
        reference
        title={t.reference}
        meta={`Créé le ${formatDateTime(t.createdAt)} · ${countryName(t.originCountry)} → ${countryName(t.destinationCountry)}`}
        actions={
          <>
            <StatusPill status={t.status} />
            {t.receiptAvailable && (
              <ButtonLink to={`/transferts/${t.id}/recu`} variant="ghost" icon="printer">
                Reçu
              </ButtonLink>
            )}
          </>
        }
      />

      {t.status === 'DEPOSIT_TO_COMPLETE' && (
        <Notice tone="amber" title="Votre dépôt doit être complété">
          {t.statusReason ?? refused?.refusalReason ?? 'Envoyez un nouveau justificatif.'}
        </Notice>
      )}
      {t.refundRequired && (
        <Notice tone="amber" title="Remboursement à prévoir">
          {t.refundNotice ?? 'IFRIK vous contactera pour le remboursement de votre dépôt.'}
        </Notice>
      )}

      <Grid kind="detail">
        <Column>
          {needsDeposit && (
            <Sheet title="Faire votre dépôt" hint="Le transfert démarre après vérification de votre dépôt">
              <FormSheet>
                <FormSection n={1} title="Déposer le total">
                  {instructions.isLoading && <SkeletonBlock lines={4} />}
                  {instructions.error && (
                    <Notice tone="red" live title="Instructions indisponibles">
                      {errorMessage(instructions.error)}
                    </Notice>
                  )}
                  {instructions.data && <DepositInstructions data={instructions.data} />}
                  <Notice title="Ou en espèces chez un agent IFRIK">
                    Donnez la référence {t.reference} à un agent de votre pays et réglez-lui le total : votre dépôt est
                    confirmé sur place, sans justificatif.
                  </Notice>
                </FormSection>
                {walletPay && <PayWithWallet transfer={t} n={2} />}
                <DepositProofForm
                  key={t.version}
                  transfer={t}
                  points={instructions.data?.deposit.points ?? []}
                  n={walletPay ? 3 : 2}
                />
              </FormSheet>
            </Sheet>
          )}

          <Sheet title="Suivi" hint="Chaque étape validée reçoit son cachet">
            <CustodyChain steps={custodySteps(t, 'client')} />
            {canCancel && (
              <CustodyActions text="Vous pouvez annuler tant que votre dépôt n'a pas été vérifié.">
                <Button variant="danger" onClick={() => setCancelling(true)}>
                  Annuler le transfert
                </Button>
              </CustodyActions>
            )}
          </Sheet>
        </Column>

        <Side kind="detail">
          {t.pickupCode && <PickupCode code={t.pickupCode} />}

          <Sheet title="Montants" className="summary">
            <AmountSummary
              amountXaf={t.amountXaf}
              feeXaf={t.feeXaf}
              feeRateBp={t.feeRateBp}
              totalXaf={t.totalXaf}
              indicative={t.feesIndicative}
              compact
            />
          </Sheet>

          <Sheet title="Bénéficiaire">
            <Parties
              items={[
                { role: 'Reçoit', name: t.beneficiary.fullName, lines: [t.beneficiary.phone, countryName(t.beneficiary.country)] },
                { role: 'Réception', name: payoutLines(t.beneficiary)[0], lines: payoutLines(t.beneficiary).slice(1) },
                ...(t.purpose ? [{ role: 'Motif', name: t.purpose }] : []),
              ]}
            />
          </Sheet>

          {t.depositProofs.length > 0 && (
            <Sheet title="Mes justificatifs">
              <DocList
                items={[...t.depositProofs].reverse().map((p) => ({
                  key: p.id,
                  name: p.originalName,
                  meta: `Envoyé le ${formatDateTime(p.submittedAt)}${p.depositDate ? ` · dépôt du ${formatLocalDate(p.depositDate)}` : ''}`,
                  reason: p.refusalReason,
                  replaced: p.status === 'REFUSED',
                  aside: (
                    <MiniStamp tone={p.status === 'ACCEPTED' ? 'green' : p.status === 'REFUSED' ? 'red' : undefined}>
                      {PROOF_STATUS[p.status]}
                    </MiniStamp>
                  ),
                }))}
              />
            </Sheet>
          )}

          <Sheet title="Chronologie">
            <Journal
              entries={[...t.timeline].reverse().map((e) => ({
                key: e.id,
                at: e.createdAt,
                who: actorLabel(e.actor, e.actorName),
                text: e.message ? `${timelineLabel(e)} · ${e.message}` : timelineLabel(e),
              }))}
            />
          </Sheet>
        </Side>
      </Grid>

      {cancelling && (
        <ReasonDialog
          title="Annuler le transfert"
          description="Le transfert sera arrêté. Si vous avez déjà déposé, IFRIK prévoira le remboursement."
          confirmLabel="Annuler le transfert"
          reasonLabel="Motif"
          reasonRequired={false}
          danger
          busy={cancel.isPending}
          error={cancel.error}
          onClose={() => {
            setCancelling(false)
            cancel.reset()
          }}
          onConfirm={(reason) =>
            cancel.mutate(
              { version: t.version, reason: reason || undefined },
              {
                onSuccess: () => {
                  setCancelling(false)
                  toast.show('Transfert annulé.', 'ok')
                },
                onError: (err) => {
                  if (errorCode(err) === 'VERSION_CONFLICT') {
                    setCancelling(false)
                    toast.show('Le transfert a changé entre-temps. Les données sont rechargées.', 'error')
                  }
                },
              },
            )
          }
        />
      )}
    </Page>
  )
}
