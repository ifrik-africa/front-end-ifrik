// Code de retrait en espèces : à transmettre au bénéficiaire, demandé par l'agent avec sa pièce d'identité
import { CopyButton } from '../../components/actions/CopyButton'
import { Sheet, SheetBody } from '../../components/overlays/Sheet'
import './deposit/DepositInstructions.css'

export function PickupCode({ code }: { code: string }) {
  return (
    <Sheet title="Code de retrait" hint="À donner au bénéficiaire, et à lui seul" aside={<CopyButton value={code} label="Copier" />}>
      <SheetBody>
        <div className="amount-due">
          <span>Code à présenter au guichet</span>
          <strong className="mono">{code.replace(/^(\d{4})(\d{4})$/, '$1 $2')}</strong>
          <small>L'agent IFRIK le demande avec la pièce d'identité du bénéficiaire avant de payer.</small>
        </div>
      </SheetBody>
    </Sheet>
  )
}
