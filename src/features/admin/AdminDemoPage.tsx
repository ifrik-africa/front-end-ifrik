// Remise à zéro des données de démonstration (active seulement si le serveur l'autorise)
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDemoReset } from '../../api/admin'
import { ApiError, errorMessage } from '../../api/errors'
import { Button } from '../../components/actions/Button'
import { ConfirmDialog } from '../../components/overlays/ConfirmDialog'
import { Notice } from '../../components/feedback/Notice'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet, SheetBody } from '../../components/overlays/Sheet'
import { useToast } from '../../components/feedback/useToast'
import { Page } from '../../layout/Page'

export function AdminDemoPage() {
  const [confirming, setConfirming] = useState(false)
  const reset = useDemoReset()
  const toast = useToast()
  const qc = useQueryClient()
  // 404 : remise à zéro désactivée côté serveur
  const disabled = reset.error instanceof ApiError && (reset.error.status === 404 || reset.error.code === 'RESOURCE_NOT_FOUND')

  return (
    <Page narrow>
      <PageHead title="Démonstration" meta="Remet les comptes, dossiers et transferts de démonstration dans leur état initial." />
      <Sheet title="Réinitialiser les données">
        <SheetBody>
          <Notice tone="amber" title="Action irréversible">
            Tous les transferts, dossiers KYC et notifications créés depuis le dernier démarrage seront effacés.
          </Notice>
        </SheetBody>
        <SheetBody>
          {disabled ? (
            <Notice tone="info" title="Réinitialisation désactivée">
              Ce serveur n'autorise pas la remise à zéro des données.
            </Notice>
          ) : (
            <Button variant="danger" icon="refresh" onClick={() => setConfirming(true)}>
              Réinitialiser la démonstration
            </Button>
          )}
        </SheetBody>
      </Sheet>

      {confirming && (
        <ConfirmDialog
          title="Réinitialiser la démonstration"
          description="Les données de démonstration seront remises dans leur état initial."
          confirmLabel="Réinitialiser"
          busy={reset.isPending}
          error={disabled ? undefined : reset.error}
          onConfirm={() =>
            reset.mutate(undefined, {
              onSuccess: (r) => {
                toast.show(r.message || 'Démonstration réinitialisée.', 'ok')
                setConfirming(false)
                qc.invalidateQueries()
              },
              onError: () => {
                if (disabled) setConfirming(false)
              },
            })
          }
          onClose={() => {
            setConfirming(false)
            if (!disabled) reset.reset()
          }}
        />
      )}
      {reset.error && !disabled && !confirming && (
        <Notice tone="red" live title="Réinitialisation impossible">
          {errorMessage(reset.error)}
        </Notice>
      )}
    </Page>
  )
}
