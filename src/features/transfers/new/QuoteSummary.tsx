// Colonne de droite : devis, contrôles avant création, bouton de création ou cachet « émis »
import type { Quote, TransferView } from '../../../api/types'
import { AmountSummary } from '../../../components/transfer/AmountSummary'
import { Button, ButtonLink } from '../../../components/actions/Button'
import { Controls, type Control } from '../../../components/transfer/Controls'
import { Sheet } from '../../../components/overlays/Sheet'
import { SkeletonBlock } from '../../../components/feedback/Skeleton'
import { Stamp } from '../../../components/status/Stamp'
import { formatStamp } from '../../../utils/format'
import './QuoteSummary.css'

interface QuoteSummaryProps {
  quote: Quote | undefined
  quoting: boolean
  controls: Control[]
  canCreate: boolean
  creating: boolean
  error?: string
  created: TransferView | null
  onCreate: () => void
}

export function QuoteSummary({ quote, quoting, controls, canCreate, creating, error, created, onCreate }: QuoteSummaryProps) {
  return (
    <Sheet as="aside" title="Récapitulatif" className="summary">
      {quote ? (
        <AmountSummary
          amountXaf={quote.amountXaf}
          feeXaf={quote.feeXaf}
          feeRateBp={quote.feeRateBp}
          totalXaf={quote.totalXaf}
          indicative={quote.indicative}
        />
      ) : quoting ? (
        <SkeletonBlock lines={3} />
      ) : (
        <p className="sum__hint">Saisissez un montant pour obtenir le devis.</p>
      )}

      <Controls items={controls} label="Contrôles avant création" />

      {created ? (
        <div className="issued" role="status">
          <Stamp size="md" title="Émis" sub={created.reference} date={formatStamp(created.createdAt)} landing />
          <p>Votre transfert est créé. Déposez maintenant le total pour qu'il démarre.</p>
          <div className="issued__actions">
            <ButtonLink to={`/transferts/${created.id}`} variant="gold">
              Voir les instructions de dépôt
            </ButtonLink>
          </div>
        </div>
      ) : (
        <>
          <Button variant="gold" size="block" icon="transfer" disabled={!canCreate} busy={creating} onClick={onCreate}>
            Créer le transfert
          </Button>
          {error && (
            <p className="summary__err" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </Sheet>
  )
}
