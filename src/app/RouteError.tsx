// Écran d'erreur du routeur (page introuvable, erreur inattendue)
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { Empty } from '../components/feedback/Empty'
import { Page } from '../layout/Page'

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <Page narrow>
      <Empty
        icon={notFound ? 'search' : 'alert'}
        title={notFound ? 'Page introuvable' : "Une erreur inattendue s'est produite"}
        action={
          <Link className="btn btn--ghost" to="/">
            Revenir à l'accueil
          </Link>
        }
      >
        {notFound ? "L'adresse demandée n'existe pas." : 'Rechargez la page ou réessayez dans un instant.'}
      </Empty>
    </Page>
  )
}
