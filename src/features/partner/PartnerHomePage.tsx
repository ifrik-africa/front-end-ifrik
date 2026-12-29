// Tableau de bord du super partenaire : soldes, réseau d'agents, demandes d'UV en attente, agents à surveiller
import { useState } from 'react'
import { useMyAgency } from '../../api/agency'
import { useKycList } from '../../api/boKyc'
import { errorMessage } from '../../api/errors'
import { useAgentRequests, useDecideAgentRequest, useMyAgents } from '../../api/partner'
import { useSession } from '../../auth/useSession'
import { ButtonLink } from '../../components/actions/Button'
import { CounterLine } from '../../components/data/CounterLine'
import { AlertList } from '../../components/feedback/AlertList'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { Column, Grid, Page, Side } from '../../layout/Page'
import { formatAmount, formatXaf } from '../../utils/format'
import { countryLabel } from '../../utils/labels'
import { isLow } from '../agency/lowBalance'
import { UvRequestDecision } from '../agency/UvRequestDecision'
import { UvRequestsTable, type Decision } from '../agency/UvRequestsTable'

export function PartnerHomePage() {
  const user = useSession()?.user
  const { data: agency, error, isLoading } = useMyAgency()
  const agents = useMyAgents()
  const pending = useAgentRequests({ status: 'PENDING', page: 0, size: 5 })
  const decide = useDecideAgentRequest()
  const [decision, setDecision] = useState<Decision | null>(null)
  const firstName = user?.displayName.split(' ')[0]
  const kycApproval = Boolean(agency?.permissions.includes('KYC_APPROVAL'))
  const files = useKycList('partner', { status: ['SUBMITTED'], page: 0, size: 1 }, kycApproval).data?.totalElements ?? 0

  const list = agents.data ?? []
  const active = list.filter((a) => a.status === 'ACTIVE').length
  const atAgents = list.reduce((sum, a) => sum + a.uvBalanceXaf, 0)
  const watch = list.filter((a) => a.status === 'SUSPENDED' || isLow(a))

  return (
    <Page>
      <PageHead
        title={firstName ? `Bonjour ${firstName}` : 'Bonjour'}
        meta={agency ? `${agency.name} · ${agency.code} · ${countryLabel(agency.country)}` : undefined}
        actions={
          <ButtonLink to="/partenaire/agents" variant="ghost" icon="network">
            Mes agents
          </ButtonLink>
        }
      />

      {error && (
        <Notice tone="red" live title="Agence indisponible">
          {errorMessage(error)}
        </Notice>
      )}
      {isLoading && (
        <Sheet>
          <SkeletonBlock lines={2} />
        </Sheet>
      )}
      {agency?.status === 'SUSPENDED' && (
        <Notice tone="red" title="Agence suspendue">
          Vos opérations et celles de vos agents sont bloquées. Contactez IFRIK.
        </Notice>
      )}
      {agency && isLow(agency) && (
        <Notice
          tone="amber"
          title="Solde UV bas"
          actions={
            <ButtonLink to="/partenaire/uv" variant="primary" size="sm">
              Demander des UV à IFRIK
            </ButtonLink>
          }
        >
          Votre solde ne suffira bientôt plus pour approvisionner vos agents.
        </Notice>
      )}

      {files > 0 && (
        <Notice
          tone="gold"
          title={files > 1 ? `${files} dossiers KYC à approuver` : '1 dossier KYC à approuver'}
          actions={
            <ButtonLink to="/partenaire/kyc" variant="primary" size="sm">
              Ouvrir les dossiers
            </ButtonLink>
          }
        >
          Vos agents ont contrôlé ces identités au guichet. Votre décision permet la première demande de transfert.
        </Notice>
      )}

      {agency && (
        <CounterLine
          label="Arrêté du réseau"
          counters={[
            { label: 'Mon solde UV', value: formatAmount(agency.uvBalanceXaf), unit: 'UV', warn: isLow(agency) },
            { label: 'Commissions', value: formatAmount(agency.commissionBalanceXaf), unit: 'FCFA' },
            {
              label: 'Demandes à traiter',
              value: pending.data?.totalElements ?? '—',
              warn: (pending.data?.totalElements ?? 0) > 0,
            },
            { label: 'Agents actifs', value: active, note: `sur ${list.length}` },
            { label: 'UV chez les agents', value: formatAmount(atAgents), unit: 'UV' },
            { label: 'Agents à surveiller', value: agents.data ? watch.length : '—', warn: watch.length > 0 },
          ]}
        />
      )}

      <Grid kind="dash">
        <Column>
          <Sheet
            title="Demandes d'UV à traiter"
            hint={agency ? `Votre solde : ${formatXaf(agency.uvBalanceXaf)}` : undefined}
            aside={
              <ButtonLink to="/partenaire/demandes" variant="ghost" size="sm">
                Toutes les demandes
              </ButtonLink>
            }
          >
            {pending.isLoading && <SkeletonBlock lines={3} />}
            {pending.data && (
              <UvRequestsTable data={pending.data} showAgency onDecide={setDecision} empty="Aucune demande à traiter" />
            )}
          </Sheet>
        </Column>
        <Side kind="dash">
          <Sheet title="Agents à surveiller" hint="Solde bas ou agence suspendue">
            {agents.isLoading && <SkeletonBlock lines={3} />}
            {agents.data && watch.length === 0 && <Empty title="Tous vos agents sont actifs et approvisionnés" icon="check" />}
            {watch.length > 0 && (
              <div className="sheet__body">
                <AlertList
                  items={watch.map((a) => ({
                    key: a.id,
                    tone: a.status === 'SUSPENDED' ? 'red' : 'amber',
                    icon: a.status === 'SUSPENDED' ? 'lock' : 'alert',
                    title: `${a.name} · ${a.code}`,
                    text: a.status === 'SUSPENDED' ? 'Agence suspendue' : `Solde UV : ${formatXaf(a.uvBalanceXaf)}`,
                    to: `/partenaire/agents/${a.id}`,
                  }))}
                />
              </div>
            )}
          </Sheet>
        </Side>
      </Grid>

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
