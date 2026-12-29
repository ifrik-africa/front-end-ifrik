// Accueil du guichet : nouvelle demande de transfert en premier, puis ce qui reste à encaisser, espèces et portefeuilles
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useMyAgency, useMyUvOperations } from '../../api/agency'
import { useDeskRequests } from '../../api/deskRequests'
import { errorMessage } from '../../api/errors'
import { useSession } from '../../auth/useSession'
import { Button, ButtonLink } from '../../components/actions/Button'
import { Empty } from '../../components/feedback/Empty'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Field } from '../../components/forms/Field'
import { Filters } from '../../components/forms/Filters'
import { OperationsTable } from '../../components/ledger/OperationsTable'
import { PageHead } from '../../components/navigation/PageHead'
import { CountBadge, Sheet, SheetBody } from '../../components/overlays/Sheet'
import { Column, Grid, Page, Side } from '../../layout/Page'
import { countryLabel } from '../../utils/labels'
import { AgencyCounters } from '../agency/AgencyCounters'
import { isLow } from '../agency/lowBalance'
import { RequestList } from './requests/RequestList'
import { VIEW_STATUS } from './requests/requestView'

function RequestsToCollect() {
  const { data, error } = useDeskRequests({
    status: VIEW_STATUS.collect,
    page: 0,
    size: 4,
    sort: ['createdAt,desc'],
  })
  const count = data?.totalElements ?? 0
  return (
    <Sheet
      title={<>Demandes à encaisser {count > 0 && <CountBadge>{count}</CountBadge>}</>}
      aside={
        <ButtonLink to="/guichet/demandes" variant="ghost" size="sm">
          Toutes les demandes
        </ButtonLink>
      }
    >
      {!data && !error && <SkeletonBlock lines={3} />}
      {error && (
        <SheetBody>
          <Notice tone="red" live title="Demandes indisponibles">
            {errorMessage(error)}
          </Notice>
        </SheetBody>
      )}
      {data && count === 0 && (
        <Empty title="Aucune demande en attente" icon="check">
          Les demandes enregistrées et non encaissées apparaîtront ici.
        </Empty>
      )}
      {data && count > 0 && <RequestList items={data.items} />}
    </Sheet>
  )
}

function CashTransfer() {
  const [reference, setReference] = useState('')
  const navigate = useNavigate()

  function find() {
    const ref = reference.trim().toUpperCase()
    if (ref) navigate(`/guichet/transferts?ref=${encodeURIComponent(ref)}`)
  }

  return (
    <Sheet title="Payer un retrait" hint="Avec la référence et le code du bénéficiaire">
      <Filters onSubmit={find}>
        <Field label="Référence" small className="field--grow">
          {(c) => (
            <input
              {...c}
              className="mono"
              autoComplete="off"
              placeholder="IFK-…"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          )}
        </Field>
        <Button type="submit" variant="primary" icon="search">
          Rechercher
        </Button>
      </Filters>
    </Sheet>
  )
}

export function AgentHomePage() {
  const user = useSession()?.user
  const { data: agency, error, isLoading } = useMyAgency()
  const operations = useMyUvOperations(0)
  const firstName = user?.displayName.split(' ')[0]

  return (
    <Page>
      <PageHead
        title={firstName ? `Bonjour ${firstName}` : 'Bonjour'}
        meta={agency ? `${agency.name} · ${agency.code} · ${agency.city}, ${countryLabel(agency.country)}` : undefined}
        actions={
          <ButtonLink to="/guichet/nouvelle-demande" variant="gold" icon="plus">
            Nouvelle demande de transfert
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
          Les opérations du guichet sont bloquées. Contactez votre super partenaire.
        </Notice>
      )}
      {agency && isLow(agency) && (
        <Notice
          tone="amber"
          title="Solde UV bas"
          actions={
            <ButtonLink to="/guichet/uv" variant="primary" size="sm">
              Demander des UV
            </ButtonLink>
          }
        >
          Les dépôts et les encaissements consomment des UV : demandez-en à votre super partenaire.
        </Notice>
      )}

      <Grid kind="dash">
        <Column>
          <RequestsToCollect />
        </Column>
        <Side kind="dash">
          <CashTransfer />
          <Sheet title="Portefeuille d'un client" hint="Dépôt ou retrait d'espèces">
            <SheetBody>
              <ButtonLink to="/guichet/portefeuilles" variant="ghost" icon="wallet" size="block">
                Dépôt ou retrait
              </ButtonLink>
            </SheetBody>
          </Sheet>
        </Side>
      </Grid>

      {agency && <AgencyCounters agency={agency} />}

      <Sheet
        title="Dernières opérations"
        aside={
          <ButtonLink to="/guichet/uv" variant="ghost" size="sm">
            Tout le relevé
          </ButtonLink>
        }
      >
        {operations.isLoading && <SkeletonBlock lines={4} />}
        {operations.data && (
          <OperationsTable
            data={{ ...operations.data, items: operations.data.items.slice(0, 6) }}
            caption="Dernières opérations de l'agence"
          />
        )}
      </Sheet>
    </Page>
  )
}
