// Reçu d'un transfert, vu du back-office
import { useParams } from 'react-router'
import { ReceiptView } from '../../transfers/receipt/ReceiptView'

export function BoReceiptPage() {
  const { id = '' } = useParams()
  return <ReceiptView scope="staff" id={id} back={{ to: `/bo/transferts/${id}`, label: 'Retour au transfert' }} />
}
