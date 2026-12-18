// Reçu d'un transfert du client
import { useParams } from 'react-router'
import { ReceiptView } from './receipt/ReceiptView'

export function ReceiptPage() {
  const { id = '' } = useParams()
  return <ReceiptView scope="client" id={id} back={{ to: `/transferts/${id}`, label: 'Retour au transfert' }} />
}
