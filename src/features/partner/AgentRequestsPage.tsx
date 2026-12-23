// Demandes d'UV des agents : accepter transfère les UV depuis le solde du super partenaire
import { useState } from 'react'
import { useMyAgency } from '../../api/agency'
import { useAgentRequests, useDecideAgentRequest } from '../../api/partner'
import { PageHead } from '../../components/navigation/PageHead'
import { Page } from '../../layout/Page'
import { formatXaf } from '../../utils/format'
import { UvRequestDecision } from '../agency/UvRequestDecision'
import { UvRequestsSheet, type RequestFilter } from '../agency/UvRequestsSheet'
import type { Decision } from '../agency/UvRequestsTable'

export function AgentRequestsPage() {
  const [filter, setFilter] = useState<RequestFilter>('PENDING')
  const [page, setPage] = useState(0)
  const [decision, setDecision] = useState<Decision | null>(null)
  const { data: me } = useMyAgency()
  const result = useAgentRequests({ status: filter === 'ALL' ? undefined : filter, page, size: 20 })
  const decide = useDecideAgentRequest()

  return (
    <Page>
      <PageHead
        title="Demandes d'UV"
        meta={me ? `Votre solde : ${formatXaf(me.uvBalanceXaf)}` : 'Demandes envoyées par vos agents.'}
      />
      <UvRequestsSheet
        filter={filter}
        onFilter={(f) => {
          setFilter(f)
          setPage(0)
        }}
        result={result}
        onPage={setPage}
        onDecide={setDecision}
        hint="Accepter transfère les UV de votre solde vers celui de l'agent"
      />
      {decision && (
        <UvRequestDecision
          decision={decision}
          mutation={decide}
          approveText={(r) => `${formatXaf(r.amountXaf)} en UV passent de votre solde à ${r.agencyName} (${r.agencyCode}).`}
          onClose={() => setDecision(null)}
        />
      )}
    </Page>
  )
}
