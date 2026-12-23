// Accueil du guichet : solde de l'agence, transfert à traiter par référence, portefeuilles, dernières opérations
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useMyAgency, useMyUvOperations } from '../../api/agency'
import { errorMessage } from '../../api/errors'
import { useSession } from '../../auth/useSession'
import { Button, ButtonLink } from '../../components/actions/Button'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Field } from '../../components/forms/Field'
import { Filters } from '../../components/forms/Filters'
import { OperationsTable } from '../../components/ledger/OperationsTable'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { Column, Grid, Page, Side } from '../../layout/Page'
import { countryLabel } from '../../utils/labels'
import { AgencyCounters } from '../agency/AgencyCounters'
import { isLow } from '../agency/lowBalance'

export function AgentHomePage() {
  const user = useSession()?.user
  const { data: agency, error, isLoading } = useMyAgency()
  const operations = useMyUvOperations(0)
  const [reference, setReference] = useState('')
  const navigate = useNavigate()
  const firstName = user?.displayName.split(' ')[0]

  function find() {
    const ref = reference.trim().toUpperCase()
    if (ref) navigate(`/guichet/transferts?ref=${encodeURIComponent(ref)}`)
  }

  return (
    <Page>
      <PageHead
        title={firstName ? `Bonjour ${firstName}` : 'Bonjour'}
        meta={agency ? `${agency.name} · ${agency.code} · ${agency.city}, ${countryLabel(agency.country)}` : undefined}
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
      {agency && <AgencyCounters agency={agency} />}

      <Grid kind="dash">
        <Column>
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
        </Column>
        <Side kind="dash">
          <Sheet title="Transfert en espèces" hint="Dépôt au départ ou retrait à l'arrivée">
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
          <Sheet title="Portefeuille d'un client" hint="Dépôt ou retrait d'espèces">
            <div className="sheet__body">
              <ButtonLink to="/guichet/portefeuilles" variant="gold" icon="wallet" size="block">
                Dépôt ou retrait
              </ButtonLink>
            </div>
          </Sheet>
        </Side>
      </Grid>
    </Page>
  )
}
