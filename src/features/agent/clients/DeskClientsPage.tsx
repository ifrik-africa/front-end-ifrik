// Clients du guichet : retrouver une fiche ou en créer une
import { useLocation } from 'react-router'
import { ButtonLink } from '../../../components/actions/Button'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet } from '../../../components/overlays/Sheet'
import { Page } from '../../../layout/Page'
import { ClientSearch } from './ClientSearch'

export function DeskClientsPage() {
  // numéro transmis par l'écran de création quand le client existe déjà
  const phone = (useLocation().state as { phone?: string } | null)?.phone

  return (
    <Page narrow>
      <PageHead
        title="Clients"
        meta="La fiche et la vérification d'identité sont faites une seule fois, pour toutes les agences."
        actions={
          <ButtonLink to="/guichet/clients/nouveau" variant="gold" icon="plus">
            Nouveau client
          </ButtonLink>
        }
      />
      <Sheet title="Rechercher un client">
        <ClientSearch initial={phone} to={(client) => `/guichet/clients/${client.id}`} />
      </Sheet>
    </Page>
  )
}
