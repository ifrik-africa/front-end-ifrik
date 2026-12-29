// Impression de la demande : original à faire signer, puis exemplaires marqués « DUPLICATA »
import { usePrintRequest } from '../../../api/deskRequests'
import { errorMessage } from '../../../api/errors'
import { openBlob } from '../../../api/files'
import type { CounterRequest } from '../../../api/types'
import { Button } from '../../../components/actions/Button'
import { Notice } from '../../../components/feedback/Notice'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { CustodyActions } from '../../../components/transfer/CustodyChain'

export function PrintRequest({ request: { reference, printCount } }: { request: CounterRequest }) {
  const print = usePrintRequest(reference)
  const first = printCount === 0

  return (
    <Sheet
      title={first ? 'Imprimer la demande' : 'Réimprimer la demande'}
      hint={
        first
          ? 'PDF A4 à faire signer par le client avant l’encaissement'
          : 'Le prochain exemplaire porte la mention DUPLICATA'
      }
    >
      <CustodyActions text="Le document porte la mention «&nbsp;Demande — ne constitue pas une preuve d'encaissement&nbsp;».">
        <Button variant={first ? 'gold' : 'ghost'} icon="printer" busy={print.isPending} onClick={() => print.mutate()}>
          {first ? 'Imprimer la demande' : 'Imprimer un duplicata'}
        </Button>
        {print.data && (
          <Button variant="ghost" icon="file" onClick={() => openBlob(print.data.pdf)}>
            Ouvrir le PDF
          </Button>
        )}
      </CustodyActions>
      {print.data && (
        <SheetBody>
          <Notice tone="green" title="PDF enregistré">
            {print.data.name} est dans les téléchargements de votre appareil.
          </Notice>
        </SheetBody>
      )}
      {print.error && (
        <SheetBody>
          <Notice tone="red" live title="Impression impossible">
            {errorMessage(print.error)}
          </Notice>
        </SheetBody>
      )}
    </Sheet>
  )
}
