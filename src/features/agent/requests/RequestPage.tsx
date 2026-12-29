// Demande de transfert : impression, encaissement, code de retrait, suivi et récapitulatif
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useDeskRequest } from '../../../api/deskRequests'
import { errorMessage } from '../../../api/errors'
import { useCountryName } from '../../../api/referentials'
import { KeyValues } from '../../../components/data/KeyValues'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet } from '../../../components/overlays/Sheet'
import { StatusPill } from '../../../components/status/Status'
import { AmountSummary } from '../../../components/transfer/AmountSummary'
import { CustodyChain } from '../../../components/transfer/CustodyChain'
import { Parties } from '../../../components/transfer/Parties'
import { Column, Grid, Page, Side } from '../../../layout/Page'
import { formatDateTime, formatXaf } from '../../../utils/format'
import { PickupCode } from '../../transfers/PickupCode'
import { payoutLines } from '../../transfers/shared/payout'
import { CashIn } from './CashIn'
import { PrintRequest } from './PrintRequest'
import { canCollect, requestSteps } from './requestView'

export function RequestPage() {
  const { reference = '' } = useParams()
  const justCreated = Boolean((useLocation().state as { created?: boolean } | null)?.created)
  const { data: r, error, isLoading } = useDeskRequest(reference)
  const countryName = useCountryName()
  // le cachet « Encaissée » reste affiché après la confirmation faite ici
  const [collectedHere, setCollectedHere] = useState(false)
  const back = { to: '/guichet/demandes', label: 'Demandes' }

  if (!r) {
    return (
      <Page>
        <PageHead title={reference} reference back={back} />
        {isLoading && (
          <Sheet>
            <SkeletonBlock lines={6} />
          </Sheet>
        )}
        {error && (
          <Notice tone="red" live title="Demande indisponible">
            {errorMessage(error)}
          </Notice>
        )}
      </Page>
    )
  }

  const toCollect = canCollect(r.status)
  const cashed = r.receivedXaf !== null && !toCollect
  const pickup = r.beneficiary.payoutMethod === 'CASH_PICKUP'
  const print = <PrintRequest request={r} />

  return (
    <Page>
      <PageHead title={r.reference} reference back={back} meta={<StatusPill kind="request" status={r.status} />} />

      {justCreated && toCollect && r.printCount === 0 && (
        <Notice tone="green" title="Demande enregistrée">
          Imprimez-la et faites-la signer par le client, puis encaissez le total.
        </Notice>
      )}
      {r.status === 'PROOF_SUBMITTED' && (
        <Notice tone="gold" title="Justificatif envoyé par le client">
          Le client a déclaré un dépôt en ligne : IFRIK le vérifie. N'encaissez pas une deuxième fois.
        </Notice>
      )}

      <Grid kind="detail">
        <Column>
          {/* tant que rien n'est encaissé, l'impression passe en premier */}
          {toCollect && print}
          {(toCollect || collectedHere) && (
            <Sheet title="Encaissement">
              <CashIn
                reference={r.reference}
                version={r.version}
                dueXaf={r.totalXaf}
                onCollected={() => setCollectedHere(true)}
              />
            </Sheet>
          )}
          {r.pickupCode && (
            <PickupCode code={r.pickupCode} hint="À remettre au client, qui le transmet au bénéficiaire" />
          )}
          {cashed && pickup && !r.pickupCode && r.status !== 'PAID' && (
            <Notice title="Code de retrait">
              Le client le trouve dans son espace en ligne, ou auprès de l'agence qui a encaissé.
            </Notice>
          )}
          <Sheet title="Suivi de la demande">
            <CustodyChain steps={requestSteps(r)} />
          </Sheet>
          {!toCollect && print}
        </Column>
        <Side kind="detail">
          <Sheet title="Montants" className="summary">
            <AmountSummary
              compact
              amountXaf={r.amountXaf}
              feeXaf={r.feeXaf}
              totalXaf={r.totalXaf}
              totalLabel={cashed ? 'Total encaissé' : 'Total à encaisser'}
            />
          </Sheet>
          <Sheet title="Récapitulatif">
            <Parties
              items={[
                {
                  role: 'Client',
                  name: <Link to={`/guichet/clients/${r.clientId}`}>{r.clientName}</Link>,
                  lines: [r.clientPhone],
                },
                {
                  role: 'Bénéficiaire',
                  name: r.beneficiary.fullName,
                  lines: [r.beneficiary.phone, ...payoutLines(r.beneficiary)],
                },
              ]}
            />
            <KeyValues
              items={[
                {
                  label: 'Corridor',
                  value: `${countryName(r.originCountry)} → ${countryName(r.destinationCountry)}`,
                },
                { label: 'Motif', value: r.purpose ?? '—' },
                { label: 'Enregistrée le', value: formatDateTime(r.createdAt) },
                { label: 'Montant reçu', value: formatXaf(r.receivedXaf) },
              ]}
            />
          </Sheet>
        </Side>
      </Grid>
    </Page>
  )
}
