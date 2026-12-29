// Détail d'un transfert côté back-office : registre de garde, décisions, justificatifs, journal
import { useState } from 'react'
import { useParams } from 'react-router'
import { useAddComment, useBoTransfer, type StaffTransferAction } from '../../../api/boTransfers'
import { errorMessage, fieldErrors } from '../../../api/errors'
import { useCountryName } from '../../../api/referentials'
import { KeyValues } from '../../../components/data/KeyValues'
import { AmountSummary } from '../../../components/transfer/AmountSummary'
import { ButtonLink } from '../../../components/actions/Button'
import { CustodyActions, CustodyChain } from '../../../components/transfer/CustodyChain'
import { Journal } from '../../../components/status/Journal'
import { NoteForm } from '../../../components/status/NoteForm'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Parties } from '../../../components/transfer/Parties'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { StatusPill } from '../../../components/status/Status'
import { useToast } from '../../../components/feedback/useToast'
import { Column, Grid, Page, Side } from '../../../layout/Page'
import { formatDateTime, formatXaf } from '../../../utils/format'
import { actorLabel, TRANSFER_CHANNEL, timelineLabel } from '../../../utils/labels'
import { custodySteps, STEP_OF_ACTION, type StepKey } from '../../transfers/shared/custody'
import { payoutLines } from '../../transfers/shared/payout'
import { ProofList } from './ProofList'
import { SenderCard } from './SenderCard'
import { TransferActions } from './TransferActions'

export function BoTransferPage() {
  const { id = '' } = useParams()
  const { data: t, error, isLoading } = useBoTransfer(id)
  const countryName = useCountryName()
  const addComment = useAddComment(id)
  const toast = useToast()
  const [landing, setLanding] = useState<StepKey | null>(null)

  const back = { to: '/bo/transferts', label: 'Transferts' }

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

  const onDone = (action: StaffTransferAction) => setLanding(STEP_OF_ACTION[action] ?? null)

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
              <ButtonLink to={`/bo/transferts/${t.id}/recu`} variant="ghost" icon="printer">
                Reçu
              </ButtonLink>
            )}
          </>
        }
      />

      {t.refundRequired && (
        <Notice tone="amber" title="Remboursement à prévoir">
          {t.refundNotice ?? 'Le dépôt du client a été confirmé avant l’arrêt du transfert.'}
        </Notice>
      )}

      <Grid kind="detail">
        <Column>
          <Sheet title="Registre de garde" hint="Chaque étape reçoit son visa">
            {t.sender && (
              <SheetBody>
                <SenderCard sender={t.sender} />
              </SheetBody>
            )}
            <CustodyChain steps={custodySteps(t, 'staff', landing)} />
            {t.availableActions.some((a) => a !== 'SUBMIT_PROOF') && (
              <CustodyActions text="Chaque décision est enregistrée dans le journal avec votre nom.">
                <TransferActions transfer={t} onDone={onDone} />
              </CustodyActions>
            )}
          </Sheet>

          {/* espèces comptées au guichet : aucun justificatif n'est attendu */}
          {(t.depositProofs.length > 0 || (t.channel === 'ONLINE' && t.receivedXaf === null)) && (
            <Sheet title="Justificatifs de dépôt">
              <ProofList proofs={t.depositProofs} />
            </Sheet>
          )}
        </Column>

        <Side kind="detail">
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

          <Sheet title="Demande">
            <KeyValues
              items={[
                { label: 'Saisie', value: TRANSFER_CHANNEL[t.channel] },
                { label: 'Motif', value: t.purpose ?? '—' },
                ...(t.receivedXaf !== null ? [{ label: 'Espèces comptées', value: formatXaf(t.receivedXaf) }] : []),
              ]}
            />
          </Sheet>

          <Sheet title="Bénéficiaire">
            <Parties
              items={[
                {
                  role: 'Reçoit',
                  name: t.beneficiary.fullName,
                  lines: [t.beneficiary.phone, countryName(t.beneficiary.country)],
                },
                { role: 'Réception', name: payoutLines(t.beneficiary)[0], lines: payoutLines(t.beneficiary).slice(1) },
              ]}
            />
          </Sheet>

          <Sheet title="Journal" hint="Notes internes invisibles du client">
            <Journal
              entries={[...t.timeline].reverse().map((e) => ({
                key: e.id,
                at: e.createdAt,
                who: actorLabel(e.actor, e.actorName),
                internal: e.visibility === 'INTERNAL',
                text: e.type === 'NOTE' ? e.message : e.message ? `${timelineLabel(e)} · ${e.message}` : timelineLabel(e),
              }))}
            />
            <NoteForm
              busy={addComment.isPending}
              error={addComment.error ? (fieldErrors(addComment.error).text ?? errorMessage(addComment.error)) : undefined}
              onAdd={(text, done) =>
                addComment.mutate(text, {
                  onSuccess: () => {
                    done()
                    toast.show('Note ajoutée.', 'ok')
                  },
                })
              }
            />
          </Sheet>
        </Side>
      </Grid>
    </Page>
  )
}
