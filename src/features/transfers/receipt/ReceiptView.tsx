// Écran du reçu (client ou back-office) : chargement, mention démo, impression
import { errorCode, errorMessage } from '../../../api/errors'
import { useReceipt } from '../../../api/transfers'
import { Button } from '../../../components/actions/Button'
import { DemoNotice, Notice } from '../../../components/feedback/Notice'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Page } from '../../../layout/Page'
import { Receipt } from './Receipt'

interface ReceiptViewProps {
  scope: 'client' | 'staff'
  id: string
  back: { to: string; label: string }
}

export function ReceiptView({ scope, id, back }: ReceiptViewProps) {
  const { data, error, isLoading } = useReceipt(scope, id)

  return (
    <Page narrow>
      <PageHead
        back={back}
        title="Reçu"
        actions={
          data && (
            <Button variant="ghost" icon="printer" onClick={() => window.print()}>
              Imprimer
            </Button>
          )
        }
      />
      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={6} />
        </Sheet>
      )}
      {error && (
        <Notice tone={errorCode(error) === 'RECEIPT_NOT_AVAILABLE' ? 'gold' : 'red'} title="Reçu indisponible" live>
          {errorCode(error) === 'RECEIPT_NOT_AVAILABLE'
            ? 'Le reçu sera disponible une fois le transfert payé.'
            : errorMessage(error)}
        </Notice>
      )}
      {data?.fictitious && <DemoNotice>{data.notice}</DemoNotice>}
      {data && <Receipt receipt={data} />}
    </Page>
  )
}
