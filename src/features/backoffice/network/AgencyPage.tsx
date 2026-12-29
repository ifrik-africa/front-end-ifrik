// Fiche d'une agence vue par IFRIK : soldes, relevé UV, agents d'un super partenaire,
// vente d'UV contre versement, habilitation et suspension (admin)
import { useState } from 'react'
import { useParams } from 'react-router'
import { ApiError, errorMessage } from '../../../api/errors'
import { useAgencies, useBoAgency, useBoAgencyOperations, useIssueUv, useSetSuperPartnerStatus } from '../../../api/network'
import { useSession } from '../../../auth/useSession'
import { Button, ButtonLink } from '../../../components/actions/Button'
import { KeyValues } from '../../../components/data/KeyValues'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { useToast } from '../../../components/feedback/useToast'
import { OperationsTable } from '../../../components/ledger/OperationsTable'
import { PageHead } from '../../../components/navigation/PageHead'
import { ConfirmDialog } from '../../../components/overlays/ConfirmDialog'
import { Sheet } from '../../../components/overlays/Sheet'
import { StatusPill } from '../../../components/status/Status'
import { Column, Grid, Page, Side } from '../../../layout/Page'
import { formatDate, formatXaf } from '../../../utils/format'
import { newIdempotencyKey } from '../../../utils/idempotency'
import { AGENCY_TYPE, countryLabel } from '../../../utils/labels'
import { AgencyCounters } from '../../agency/AgencyCounters'
import { AgencyTable } from '../../agency/AgencyTable'
import { AmountDialog } from '../../agency/AmountDialog'
import { AgencyPermissions } from './AgencyPermissions'

export function AgencyPage() {
  const { id = '' } = useParams()
  const admin = useSession()?.user.role === 'ADMIN'
  const { data: agency, error, isLoading } = useBoAgency(id)
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState<'issue' | 'status' | null>(null)
  const [key, setKey] = useState(newIdempotencyKey)
  const operations = useBoAgencyOperations(id, page)
  const partner = agency?.type === 'SUPER_PARTNER'
  const agents = useAgencies({ superPartnerId: id, type: 'AGENT', size: 50, sort: ['code,asc'] }, partner)
  const issue = useIssueUv(id)
  const setStatus = useSetSuperPartnerStatus(id)
  const toast = useToast()

  function close() {
    setOpen(null)
    issue.reset()
    setStatus.reset()
  }

  if (error || isLoading || !agency) {
    return (
      <Page>
        <PageHead title="Agence" back={{ to: '/bo/reseau', label: 'Agences et UV' }} />
        {error ? (
          <Notice tone="red" live title="Agence introuvable">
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

  const suspended = agency.status === 'SUSPENDED'

  return (
    <Page>
      <PageHead
        title={agency.name}
        meta={
          <>
            <StatusPill kind="agency" status={agency.status} /> {AGENCY_TYPE[agency.type]} · {agency.code} ·{' '}
            {agency.city}, {countryLabel(agency.country)}
          </>
        }
        back={{ to: '/bo/reseau', label: 'Agences et UV' }}
        actions={
          partner ? (
            <>
              <Button variant="gold" icon="cash" disabled={suspended} onClick={() => setOpen('issue')}>
                Vendre des UV
              </Button>
              {admin && (
                <Button variant={suspended ? 'primary' : 'danger'} onClick={() => setOpen('status')}>
                  {suspended ? 'Réactiver' : 'Suspendre'}
                </Button>
              )}
            </>
          ) : (
            agency.superPartnerId && (
              <ButtonLink to={`/bo/reseau/${agency.superPartnerId}`} variant="ghost" icon="network">
                Son super partenaire
              </ButtonLink>
            )
          )
        }
      />

      <AgencyCounters agency={agency} />

      <Grid kind="detail">
        <Column>
          {partner && (
            <Sheet title="Ses agents" hint="Approvisionnés par ce super partenaire">
              {agents.isLoading && <SkeletonBlock lines={3} />}
              {agents.data && agents.data.items.length === 0 && <Empty title="Aucun agent pour le moment" icon="network" />}
              {agents.data && agents.data.items.length > 0 && (
                <AgencyTable items={agents.data.items} linkTo={(a) => `/bo/reseau/${a.id}`} />
              )}
            </Sheet>
          )}
          <Sheet title="Relevé UV" hint="Opérations de l'agence">
            {operations.isLoading && <SkeletonBlock lines={4} />}
            {operations.data && <OperationsTable data={operations.data} caption="Relevé UV de l'agence" onPage={setPage} />}
          </Sheet>
        </Column>
        <Side kind="detail">
          <AgencyPermissions agency={agency} />
          <Sheet title="Fiche de l'agence">
            <KeyValues
              items={[
                { label: 'Responsable', value: agency.managerName },
                { label: 'Code', value: <span className="mono">{agency.code}</span> },
                { label: 'Ville', value: agency.city },
                { label: 'Adresse', value: agency.address ?? '—' },
                { label: 'Pays', value: countryLabel(agency.country) },
                { label: 'Créée le', value: formatDate(agency.createdAt) },
              ]}
            />
          </Sheet>
        </Side>
      </Grid>

      {open === 'issue' && (
        <AmountDialog
          title="Vendre des UV"
          description={`IFRIK émet des UV pour ${agency.name} contre son versement. Vérifiez d'abord que le versement est arrivé.`}
          amountLabel="Montant versé"
          reference="required"
          confirmLabel="Émettre les UV"
          variant="gold"
          busy={issue.isPending}
          error={issue.error}
          onClose={close}
          onConfirm={({ amountXaf, reference }) =>
            issue.mutate(
              { body: { amountXaf, paymentReference: reference ?? '' }, idempotencyKey: key },
              {
                onSuccess: () => {
                  setKey(newIdempotencyKey())
                  close()
                  toast.show(`${formatXaf(amountXaf)} en UV émis.`, 'ok')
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
          title={suspended ? 'Réactiver le super partenaire' : 'Suspendre le super partenaire'}
          description={
            suspended
              ? `${agency.name} et ses agents pourront de nouveau faire des opérations.`
              : `${agency.name} et tous ses agents sont bloqués tant que la suspension dure. Les soldes sont conservés.`
          }
          confirmLabel={suspended ? 'Réactiver' : 'Suspendre'}
          busy={setStatus.isPending}
          error={setStatus.error}
          onClose={close}
          onConfirm={() =>
            setStatus.mutate(
              { status: suspended ? 'ACTIVE' : 'SUSPENDED', version: agency.version },
              {
                onSuccess: () => {
                  close()
                  toast.show(suspended ? 'Super partenaire réactivé.' : 'Super partenaire suspendu.', 'ok')
                },
              },
            )
          }
        />
      )}
    </Page>
  )
}
