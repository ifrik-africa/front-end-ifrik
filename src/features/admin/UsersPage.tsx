// Comptes : opérateurs, administrateurs et clients ; création d'opérateur, activation
import { useState } from 'react'
import { useSetUserEnabled, useUsers } from '../../api/admin'
import { errorCode, errorMessage } from '../../api/errors'
import type { Role, UserSummary } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { Button } from '../../components/actions/Button'
import { Empty } from '../../components/feedback/Empty'
import { Field } from '../../components/forms/Field'
import { Select } from '../../components/forms/inputs'
import { Filters } from '../../components/forms/Filters'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Pager } from '../../components/navigation/Pager'
import { Sheet } from '../../components/overlays/Sheet'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { Switch } from '../../components/forms/Switch'
import { Row, Table, WhoCell } from '../../components/data/Table'
import { useToast } from '../../components/feedback/useToast'
import { Page } from '../../layout/Page'
import { formatDate, searchText } from '../../utils/format'
import { ROLE } from '../../utils/labels'
import { useListParams } from '../../utils/useListParams'
import { CreateOperatorDialog } from './CreateOperatorDialog'

function EnabledSwitch({ user, self }: { user: UserSummary; self: boolean }) {
  const mutation = useSetUserEnabled()
  const toast = useToast()
  return (
    <Switch
      label={user.enabled ? 'Compte actif' : 'Compte désactivé'}
      hideLabel
      checked={user.enabled}
      disabled={self || mutation.isPending}
      onChange={(e) =>
        mutation.mutate(
          { id: user.id, enabled: e.target.checked, version: user.version },
          {
            onSuccess: (u) => toast.show(u.enabled ? 'Compte réactivé.' : 'Compte désactivé.', 'ok'),
            onError: (err) =>
              toast.show(
                errorCode(err) === 'VERSION_CONFLICT' ? 'Le compte a changé entre-temps, réessayez.' : errorMessage(err),
                'error',
              ),
          },
        )
      }
    />
  )
}

export function UsersPage() {
  const list = useListParams('createdAt,desc')
  const session = useSession()
  const [q, setQ] = useState(list.get('q'))
  const [creating, setCreating] = useState(false)
  const role = list.get('role') as Role | ''
  const { data, error, isLoading } = useUsers({
    role: role || undefined,
    q: searchText(list.get('q')) || undefined,
    page: list.page,
    size: 20,
    sort: [list.sort],
  })

  return (
    <Page>
      <PageHead
        title="Comptes"
        meta="Les opérateurs traitent les dépôts et les dossiers KYC."
        actions={
          <Button variant="primary" icon="plus" onClick={() => setCreating(true)}>
            Nouvel opérateur
          </Button>
        }
      />
      <Sheet title="Utilisateurs">
        <Filters onSubmit={() => list.setFilters({ q: q.trim() })}>
          <Field label="Recherche" small className="field--grow">
            {(c) => <input {...c} type="search" value={q} onChange={(e) => setQ(e.target.value)} />}
          </Field>
          <Field label="Rôle" small>
            {(c) => (
              <Select {...c} value={role} onChange={(e) => list.setFilters({ role: e.target.value })}>
                <option value="">Tous</option>
                <option value="OPERATOR">Opérateurs</option>
                <option value="ADMIN">Admins</option>
                <option value="CLIENT">Clients</option>
              </Select>
            )}
          </Field>
          <Button type="submit" variant="ghost" icon="search">
            Rechercher
          </Button>
        </Filters>

        {error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Liste indisponible">
              {errorMessage(error)}
            </Notice>
          </div>
        )}
        {isLoading && <SkeletonBlock lines={5} />}
        {data && data.items.length === 0 && <Empty title="Aucun compte" icon="users" />}
        {data && data.items.length > 0 && (
          <>
            <Table
              caption="Comptes"
              head={
                <>
                  <th>Nom</th>
                  <th>Contact</th>
                  <th>Rôle</th>
                  <th>Créé le</th>
                  <th>Actif</th>
                </>
              }
            >
              {data.items.map((u) => (
                <Row key={u.id}>
                  <WhoCell main={u.displayName} />
                  <WhoCell label="Contact" main={u.email ?? u.phone} sub={u.email ? u.phone : 'Créé au guichet'} />
                  <td data-label="Rôle">
                    <span className="chip">{ROLE[u.role]}</span>
                  </td>
                  <td data-label="Créé le">{formatDate(u.createdAt)}</td>
                  <td className="corner">
                    <EnabledSwitch user={u} self={u.id === session?.user.id} />
                  </td>
                </Row>
              ))}
            </Table>
            <Pager
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              size={data.size}
              onPage={list.setPage}
            />
          </>
        )}
      </Sheet>

      {creating && <CreateOperatorDialog onClose={() => setCreating(false)} />}
    </Page>
  )
}
