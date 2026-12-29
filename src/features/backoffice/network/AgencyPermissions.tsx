// Habilitation d'une agence, donnée par l'admin : encaisser les transferts (agent), décider des KYC (super partenaire)
import { errorCode, errorMessage } from '../../../api/errors'
import { useSetAgencyPermissions } from '../../../api/network'
import type { Agency, AgencyPermission } from '../../../api/types'
import { useSession } from '../../../auth/useSession'
import { useToast } from '../../../components/feedback/useToast'
import { Switch } from '../../../components/forms/Switch'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { AGENCY_PERMISSION } from '../../../utils/labels'

export function AgencyPermissions({ agency }: { agency: Agency }) {
  const admin = useSession()?.user.role === 'ADMIN'
  const permission: AgencyPermission = agency.type === 'AGENT' ? 'CASH_COLLECTION' : 'KYC_APPROVAL'
  const save = useSetAgencyPermissions(agency.id)
  const toast = useToast()

  function toggle(granted: boolean) {
    save.mutate(
      { permissions: granted ? [permission] : [], version: agency.version },
      {
        onSuccess: () => toast.show(granted ? 'Habilitation donnée.' : 'Habilitation retirée.', 'ok'),
        onError: (err) =>
          toast.show(
            errorCode(err) === 'VERSION_CONFLICT' ? "L'agence a changé entre-temps, rechargez la page." : errorMessage(err),
            'error',
          ),
      },
    )
  }

  return (
    <Sheet title="Habilitation" hint={admin ? 'Prise en compte tout de suite' : "Modifiable par l'admin IFRIK"}>
      <SheetBody>
        <Switch
          label={AGENCY_PERMISSION[permission]}
          checked={agency.permissions.includes(permission)}
          disabled={!admin || save.isPending}
          onChange={(e) => toggle(e.target.checked)}
        />
      </SheetBody>
    </Sheet>
  )
}
