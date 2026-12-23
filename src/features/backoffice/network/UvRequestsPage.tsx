// Demandes d'UV des super partenaires : accepter émet les UV contre le versement indiqué
import { useState } from 'react'
import { useDecideUvRequest, useUvRequests } from '../../../api/network'
import { PageHead } from '../../../components/navigation/PageHead'
import { Page } from '../../../layout/Page'
import { formatXaf } from '../../../utils/format'
import { UvRequestDecision } from '../../agency/UvRequestDecision'
import { UvRequestsSheet, type RequestFilter } from '../../agency/UvRequestsSheet'
import type { Decision } from '../../agency/UvRequestsTable'

export function UvRequestsPage() {
  const [filter, setFilter] = useState<RequestFilter>('PENDING')
  const [page, setPage] = useState(0)
  const [decision, setDecision] = useState<Decision | null>(null)
  const result = useUvRequests({ status: filter === 'ALL' ? undefined : filter, page, size: 20 })
  const decide = useDecideUvRequest()

  return (
    <Page>
      <PageHead title="Demandes d'UV" meta="Demandes des super partenaires. Vérifiez le versement avant d'accepter." />
      <UvRequestsSheet
        filter={filter}
        onFilter={(f) => {
          setFilter(f)
          setPage(0)
        }}
        result={result}
        onPage={setPage}
        onDecide={setDecision}
        hint="Accepter émet les UV pour le super partenaire"
      />
      {decision && (
        <UvRequestDecision
          decision={decision}
          mutation={decide}
          approveText={(r) =>
            `IFRIK émet ${formatXaf(r.amountXaf)} en UV pour ${r.agencyName} (${r.agencyCode}).` +
            (r.paymentReference ? ` Versement indiqué : ${r.paymentReference}.` : ' Aucun versement indiqué.')
          }
          onClose={() => setDecision(null)}
        />
      )}
    </Page>
  )
}
