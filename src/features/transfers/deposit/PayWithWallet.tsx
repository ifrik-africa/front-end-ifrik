// Régler le transfert avec le portefeuille IFRIK : total débité, dépôt confirmé tout de suite
import { useState } from 'react'
import type { TransferView } from '../../../api/types'
import { usePayTransfer, useWallet } from '../../../api/wallet'
import { Button } from '../../../components/actions/Button'
import { FormSection } from '../../../components/forms/FormSection'
import { useToast } from '../../../components/feedback/useToast'
import { formatXaf } from '../../../utils/format'
import { PinDialog } from '../../wallet/PinDialog'

export function PayWithWallet({ transfer, n }: { transfer: TransferView; n: number }) {
  const { data: wallet } = useWallet()
  const pay = usePayTransfer(transfer.id)
  const toast = useToast()
  const [open, setOpen] = useState(false)

  // pas de portefeuille ouvert, ou portefeuille d'un autre pays que le départ
  if (!wallet || wallet.country !== transfer.originCountry) return null

  const usable = wallet.status === 'ACTIVE' && wallet.pinStatus === 'SET'
  const enough = wallet.balanceXaf >= transfer.totalXaf

  return (
    <FormSection n={n} title="Payer avec mon portefeuille">
      <p className="field__help">
        Solde disponible : {formatXaf(wallet.balanceXaf)}. Le total est débité et le dépôt est confirmé tout de suite.
      </p>
      <Button variant="gold" icon="wallet" disabled={!usable || !enough} onClick={() => setOpen(true)}>
        Payer {formatXaf(transfer.totalXaf)}
      </Button>
      {usable && !enough && <p className="field__help">Solde insuffisant : déposez d'abord des espèces chez un agent.</p>}

      {open && (
        <PinDialog
          title="Payer avec mon portefeuille"
          description={`${formatXaf(transfer.totalXaf)} seront débités pour le transfert ${transfer.reference}.`}
          confirmLabel="Payer"
          busy={pay.isPending}
          error={pay.error}
          onClose={() => {
            setOpen(false)
            pay.reset()
          }}
          onConfirm={(pin) =>
            pay.mutate(
              { version: transfer.version, pin },
              {
                onSuccess: () => {
                  setOpen(false)
                  toast.show('Transfert payé avec votre portefeuille.', 'ok')
                },
              },
            )
          }
        />
      )}
    </FormSection>
  )
}
