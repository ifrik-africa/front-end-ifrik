// Marchands : code de paiement, pays, activation (admin) ; création d'un marchand (admin)
import { useState } from 'react'
import { useMerchants, useSetMerchantActive } from '../../../api/boWallets'
import { errorCode, errorMessage } from '../../../api/errors'
import type { Merchant } from '../../../api/types'
import { useSession } from '../../../auth/useSession'
import { Button } from '../../../components/actions/Button'
import { Row, Table, WhoCell } from '../../../components/data/Table'
import { Empty } from '../../../components/feedback/Empty'
import { Notice } from '../../../components/feedback/Notice'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { useToast } from '../../../components/feedback/useToast'
import { Switch } from '../../../components/forms/Switch'
import { PageHead } from '../../../components/navigation/PageHead'
import { Pager } from '../../../components/navigation/Pager'
import { Sheet } from '../../../components/overlays/Sheet'
import { MiniStamp } from '../../../components/status/Stamp'
import { Page } from '../../../layout/Page'
import { countryLabel } from '../../../utils/labels'
import { CreateMerchantDialog } from './CreateMerchantDialog'

function ActiveSwitch({ merchant }: { merchant: Merchant }) {
  const mutation = useSetMerchantActive()
  const toast = useToast()
  return (
    <Switch
      label={merchant.active ? 'Actif' : 'Inactif'}
      checked={merchant.active}
      disabled={mutation.isPending}
      onChange={(e) =>
        mutation.mutate(
          { id: merchant.id, active: e.target.checked, version: merchant.version },
          {
            onError: (err) =>
              toast.show(errorCode(err) === 'VERSION_CONFLICT' ? 'Le marchand a changé entre-temps.' : errorMessage(err), 'error'),
          },
        )
      }
    />
  )
}

export function MerchantsPage() {
  const admin = useSession()?.user.role === 'ADMIN'
  const [page, setPage] = useState(0)
  const [creating, setCreating] = useState(false)
  const { data, error, isLoading } = useMerchants(page)

  return (
    <Page>
      <PageHead
        title="Marchands"
        meta="Les clients paient un marchand avec son code ; l'argent arrive sur le portefeuille du propriétaire."
        actions={
          admin && (
            <Button variant="gold" icon="plus" onClick={() => setCreating(true)}>
              Nouveau marchand
            </Button>
          )
        }
      />
      <Sheet title="Registre des marchands" hint={data ? `${data.totalElements} marchand(s)` : undefined}>
        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={4} />}
        {data && data.items.length === 0 && <Empty title="Aucun marchand" icon="cash" />}
        {data && data.items.length > 0 && (
          <>
            <Table
              caption="Marchands"
              head={
                <>
                  <th>Code</th>
                  <th>Marchand</th>
                  <th>Pays</th>
                  <th>Statut</th>
                </>
              }
            >
              {data.items.map((m) => (
                <Row key={m.id}>
                  <td className="mono">{m.code}</td>
                  <WhoCell label="Marchand" main={m.name} />
                  <td data-label="Pays">{countryLabel(m.country)}</td>
                  <td className="corner">
                    {admin ? (
                      <ActiveSwitch key={m.version} merchant={m} />
                    ) : (
                      <MiniStamp tone={m.active ? 'green' : 'red'}>{m.active ? 'Actif' : 'Inactif'}</MiniStamp>
                    )}
                  </td>
                </Row>
              ))}
            </Table>
            <Pager page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} size={data.size} onPage={setPage} />
          </>
        )}
      </Sheet>
      {creating && <CreateMerchantDialog onClose={() => setCreating(false)} />}
    </Page>
  )
}
