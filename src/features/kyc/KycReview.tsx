// Dossier KYC en lecture seule (soumis, validé ou rejeté)
import type { KycFile } from '../../api/types'
import { Empty } from '../../components/feedback/Empty'
import { IdDocs } from '../../components/documents/IdDocs'
import { Journal } from '../../components/status/Journal'
import { KeyValues } from '../../components/data/KeyValues'
import { Sheet, SheetBody } from '../../components/overlays/Sheet'
import { Stamp } from '../../components/status/Stamp'
import { Column, Grid, Side } from '../../layout/Page'
import { formatStamp } from '../../utils/format'
import { KYC_STATUS } from '../../utils/labels'
import { historyEntries, identityItems } from './shared/kycView'

export function KycReview({ file }: { file: KycFile }) {
  const decided = file.status === 'VALIDATED' || file.status === 'REJECTED'
  return (
    <Grid kind="detail">
      <Column>
        <Sheet title="Informations déclarées">
          <KeyValues items={identityItems(file)} />
        </Sheet>
        <Sheet title="Carte nationale d'identité">
          {file.documents.some((d) => !d.replacedAt) ? (
            <IdDocs documents={file.documents.filter((d) => !d.replacedAt)} />
          ) : (
            <Empty title="Aucune pièce" icon="id" />
          )}
        </Sheet>
      </Column>
      <Side kind="detail">
        {decided && file.decidedAt && (
          <Sheet title="Décision">
            <SheetBody>
              <Stamp
                size="lg"
                tone={file.status === 'VALIDATED' ? 'green' : 'red'}
                tilt={-4}
                title={KYC_STATUS[file.status]}
                sub="IFRIK"
                date={formatStamp(file.decidedAt)}
              />
            </SheetBody>
          </Sheet>
        )}
        <Sheet title="Historique">
          {file.history.length > 0 ? <Journal entries={historyEntries(file)} /> : <Empty title="Aucun événement" icon="clock" />}
        </Sheet>
      </Side>
    </Grid>
  )
}
