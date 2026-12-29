// Fiche d'un agent : soldes, relevé UV, approvisionnement depuis le solde du super partenaire, suspension
import { useState } from 'react'
import { useParams } from 'react-router'
import { useMyAgency } from '../../api/agency'
import { ApiError, errorMessage } from '../../api/errors'
import { useAgentOperations, useMyAgent, useSetAgentStatus, useSupplyAgent } from '../../api/partner'
import { Button } from '../../components/actions/Button'
import { KeyValues } from '../../components/data/KeyValues'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/useToast'
import { OperationsTable } from '../../components/ledger/OperationsTable'
import { PageHead } from '../../components/navigation/PageHead'
import { ConfirmDialog } from '../../components/overlays/ConfirmDialog'
import { Sheet } from '../../components/overlays/Sheet'
import { StatusPill } from '../../components/status/Status'
import { Column, Grid, Page, Side } from '../../layout/Page'
import { formatDate, formatXaf } from '../../utils/format'
import { newIdempotencyKey } from '../../utils/idempotency'
import { AgencyCounters } from '../agency/AgencyCounters'
import { AmountDialog } from '../agency/AmountDialog'

export function AgentPage() {
  const { id = '' } = useParams()
  const { data: agent, error, isLoading } = useMyAgent(id)
  const { data: me } = useMyAgency()
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState<'supply' | 'status' | null>(null)
  const [key, setKey] = useState(newIdempotencyKey)
  const operations = useAgentOperations(id, page)
  const supply = useSupplyAgent()
  const setStatus = useSetAgentStatus(id)
  const toast = useToast()

  function close() {
    setOpen(null)
    supply.reset()
    setStatus.reset()
  }

  if (error || isLoading || !agent) {
    return (
      <Page>
        <PageHead title="Agent" back={{ to: '/partenaire/agents', label: 'Agents' }} />
        {error ? (
          <Notice tone="red" live title="Agent introuvable">
            {errorMessage(error)}
          </Notice>
        ) : (
          <Sheet>
            <SkeletonBlock lines={4} />
          </Sheet>
        )}
      </Page>
    )
  }

  const suspended = agent.status === 'SUSPENDED'

  return (
    <Page>
      <PageHead
        title={agent.name}
        meta={
          <>
            <StatusPill kind="agency" status={agent.status} /> {agent.code} · {agent.city}
          </>
        }
        back={{ to: '/partenaire/agents', label: 'Agents' }}
        actions={
          <>
            <Button variant="gold" icon="cash" disabled={suspended} onClick={() => setOpen('supply')}>
              Donner des UV
            </Button>
            <Button variant={suspended ? 'primary' : 'danger'} onClick={() => setOpen('status')}>
              {suspended ? 'Réactiver' : 'Suspendre'}
            </Button>
          </>
        }
      />

      <AgencyCounters agency={agent} label="Soldes de l'agent" />

      <Grid kind="detail">
        <Column>
          <Sheet title="Relevé UV" hint="Opérations de l'agent">
            {operations.isLoading && <SkeletonBlock lines={4} />}
            {operations.data && <OperationsTable data={operations.data} caption="Relevé UV de l'agent" onPage={setPage} />}
          </Sheet>
        </Column>
        <Side kind="detail">
          <Sheet title="Fiche de l'agence">
            <KeyValues
              items={[
                { label: 'Responsable', value: agent.managerName },
                { label: 'Code', value: <span className="mono">{agent.code}</span> },
                { label: 'Ville', value: agent.city },
                { label: 'Adresse', value: agent.address ?? '—' },
                { label: 'Encaissement', value: agent.permissions.includes('CASH_COLLECTION') ? 'Habilitée' : 'Non habilitée' },
                { label: 'Créée le', value: formatDate(agent.createdAt) },
              ]}
            />
          </Sheet>
        </Side>
      </Grid>

      {open === 'supply' && (
        <AmountDialog
          title="Donner des UV"
          description={`Les UV passent de votre solde à celui de ${agent.name}.`}
          amountHelp={me ? `Votre solde : ${formatXaf(me.uvBalanceXaf)}` : undefined}
          max={me?.uvBalanceXaf}
          reference="optional"
          referenceHelp="Numéro du versement de l'agent, s'il vous a payé ces UV."
          confirmLabel="Donner les UV"
          variant="gold"
          busy={supply.isPending}
          error={supply.error}
          onClose={close}
          onConfirm={({ amountXaf, reference }) =>
            supply.mutate(
              { body: { agentId: agent.id, amountXaf, paymentReference: reference }, idempotencyKey: key },
              {
                onSuccess: () => {
                  setKey(newIdempotencyKey())
                  close()
                  toast.show(`${formatXaf(amountXaf)} donnés à ${agent.name}`, 'ok')
                },
                onError: (err) => {
                  if (err instanceof ApiError) setKey(newIdempotencyKey())
                },
              },
            )
          }
        />
      )}
      {open === 'status' && (
        <ConfirmDialog
          title={suspended ? "Réactiver l'agent" : "Suspendre l'agent"}
          description={
            suspended
              ? `${agent.name} pourra de nouveau servir les clients.`
              : `${agent.name} ne pourra plus faire d'opération tant qu'il est suspendu. Son solde est conservé.`
          }
          confirmLabel={suspended ? 'Réactiver' : 'Suspendre'}
          busy={setStatus.isPending}
          error={setStatus.error}
          onClose={close}
          onConfirm={() =>
            setStatus.mutate(
              { status: suspended ? 'ACTIVE' : 'SUSPENDED', version: agent.version },
              {
                onSuccess: () => {
                  close()
                  toast.show(suspended ? 'Agent réactivé.' : 'Agent suspendu.', 'ok')
                },
              },
            )
          }
        />
      )}
    </Page>
  )
}
