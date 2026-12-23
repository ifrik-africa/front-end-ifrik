// Agents du super partenaire : solde UV (alerte sous le seuil), commissions, statut ; création d'un agent
import { useState } from 'react'
import { errorMessage } from '../../api/errors'
import { useMyAgents } from '../../api/partner'
import { Button } from '../../components/actions/Button'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { Page } from '../../layout/Page'
import { AgencyTable } from '../agency/AgencyTable'
import { CreateAgencyDialog } from '../agency/CreateAgencyDialog'

export function AgentsPage() {
  const { data, error, isLoading } = useMyAgents()
  const [creating, setCreating] = useState(false)

  return (
    <Page>
      <PageHead
        title="Agents"
        meta={data ? `${data.length} agent(s) dans votre réseau` : undefined}
        actions={
          <Button variant="gold" icon="plus" onClick={() => setCreating(true)}>
            Nouvel agent
          </Button>
        }
      />
      <Sheet title="Mon réseau" hint="Cliquez sur un agent pour voir son relevé et lui donner des UV">
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={4} />}
        {data && data.length === 0 && (
          <Empty title="Aucun agent pour le moment" icon="network">
            Créez votre premier agent : il pourra servir les clients dès que vous lui aurez donné des UV.
          </Empty>
        )}
        {data && data.length > 0 && <AgencyTable items={data} linkTo={(a) => `/partenaire/agents/${a.id}`} />}
      </Sheet>
      {creating && <CreateAgencyDialog kind="agent" onClose={() => setCreating(false)} />}
    </Page>
  )
}
