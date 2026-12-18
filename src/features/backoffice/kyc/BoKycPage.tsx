// Examen d'un dossier KYC : identité, pièce recto / verso, consentements, historique, décision
import { useState } from 'react'
import { useParams } from 'react-router'
import { useBoKycFile } from '../../../api/boKyc'
import { errorMessage } from '../../../api/errors'
import { CustodyActions } from '../../../components/transfer/CustodyChain'
import { Empty } from '../../../components/feedback/Empty'
import { IdDocs } from '../../../components/documents/IdDocs'
import { Journal } from '../../../components/status/Journal'
import { KeyValues } from '../../../components/data/KeyValues'
import { Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Parties } from '../../../components/transfer/Parties'
import { Sheet } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Stamp } from '../../../components/status/Stamp'
import { StatusPill } from '../../../components/status/Status'
import { Column, Grid, Page, Side } from '../../../layout/Page'
import { formatDateTime, formatStamp } from '../../../utils/format'
import { CONSENT, KYC_STATUS } from '../../../utils/labels'
import { historyEntries, identityItems } from '../../kyc/shared/kycView'
import { KycDecision } from './KycDecision'

export function BoKycPage() {
  const { id = '' } = useParams()
  const { data: f, error, isLoading } = useBoKycFile(id)
  const [landed, setLanded] = useState(false)
  const back = { to: '/bo/kyc', label: 'Dossiers KYC' }

  if (isLoading) {
    return (
      <Page>
        <PageHead title="Dossier KYC" back={back} />
        <Sheet>
          <SkeletonBlock lines={8} />
        </Sheet>
      </Page>
    )
  }
  if (error || !f) {
    return (
      <Page>
        <PageHead title="Dossier KYC" back={back} />
        <Notice tone="red" live title="Dossier introuvable">
          {errorMessage(error)}
        </Notice>
      </Page>
    )
  }

  const name = f.client?.displayName ?? ([f.firstNames, f.lastName].filter(Boolean).join(' ') || 'Client')
  const decided = f.status === 'VALIDATED' || f.status === 'REJECTED' || f.status === 'COMPLEMENT_REQUESTED'
  const tone = f.status === 'VALIDATED' ? 'green' : f.status === 'REJECTED' ? 'red' : undefined

  return (
    <Page>
      <PageHead
        back={back}
        title={name}
        meta={f.submittedAt ? `Soumis le ${formatDateTime(f.submittedAt)}` : 'Dossier non soumis'}
        actions={<StatusPill kind="kyc" status={f.status} />}
      />

      {f.statusReason && (
        <Notice tone={f.status === 'REJECTED' ? 'red' : 'amber'} title="Motif communiqué au client">
          {f.statusReason}
        </Notice>
      )}

      <Grid kind="detail">
        <Column>
          <Sheet title="Identité déclarée">
            <KeyValues items={identityItems(f)} />
          </Sheet>
          <Sheet title="Pièce d'identité" hint="Recto et verso, à comparer avec les données déclarées">
            {f.documents.some((d) => !d.replacedAt) ? (
              <IdDocs documents={f.documents} />
            ) : (
              <Empty title="Aucune pièce envoyée" icon="id" />
            )}
          </Sheet>
          <Sheet title="Décision" hint="Le motif est communiqué au client">
            <div className="sheet__body">
              {decided && f.decidedAt ? (
                <Stamp
                  size="lg"
                  tone={tone}
                  tilt={-4}
                  title={KYC_STATUS[f.status]}
                  date={formatStamp(f.decidedAt)}
                  landing={landed}
                />
              ) : (
                <p className="sheet__hint">Vérifiez la pièce et les données avant de décider.</p>
              )}
            </div>
            <CustodyActions text="Chaque décision est enregistrée dans l'historique du dossier.">
              <KycDecision file={f} onDone={() => setLanded(true)} />
            </CustodyActions>
          </Sheet>
        </Column>

        <Side kind="detail">
          {f.client && (
            <Sheet title="Compte client">
              <Parties
                items={[{ role: 'Titulaire', name: f.client.displayName, lines: [f.client.phone, f.client.email] }]}
              />
            </Sheet>
          )}
          <Sheet title="Consentements">
            <Parties
              items={f.requiredConsents.map((rc) => {
                const given = f.consents.find((c) => c.code === rc.code)
                return {
                  role: given ? `Accepté le ${formatDateTime(given.acceptedAt)}` : 'Non accepté',
                  name: CONSENT[rc.code] ?? rc.code,
                  lines: [`Version ${rc.textVersion}`],
                }
              })}
            />
          </Sheet>
          <Sheet title="Historique">
            {f.history.length > 0 ? <Journal entries={historyEntries(f)} /> : <Empty title="Aucun événement" icon="clock" />}
          </Sheet>
        </Side>
      </Grid>
    </Page>
  )
}
