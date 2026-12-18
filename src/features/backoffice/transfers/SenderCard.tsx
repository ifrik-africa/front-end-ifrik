// Fiche de l'expéditeur avec le visa de son identité
import type { Sender } from '../../../api/types'
import { ButtonLink } from '../../../components/actions/Button'
import { Stamp } from '../../../components/status/Stamp'
import { initials } from '../../../utils/format'
import { KYC_STATUS } from '../../../utils/labels'
import './SenderCard.css'

export function SenderCard({ sender }: { sender: Sender }) {
  const tone = sender.kycStatus === 'VALIDATED' ? 'green' : sender.kycStatus === 'REJECTED' ? 'red' : 'gold'
  return (
    <div className="client-card">
      <div className="client-card__id">
        <span className="client-card__initials" aria-hidden="true">
          {initials(sender.displayName)}
        </span>
        <div>
          <strong>{sender.displayName ?? 'Client'}</strong>
          <span>{[sender.phone, sender.email].filter(Boolean).join(' · ')}</span>
        </div>
      </div>
      <Stamp size="sm" tone={tone} title="Identité" sub={KYC_STATUS[sender.kycStatus]} />
      <ButtonLink
        to={`/bo/clients?q=${encodeURIComponent(sender.email ?? sender.phone ?? '')}`}
        variant="ghost"
        size="sm"
      >
        Fiche client
      </ButtonLink>
    </div>
  )
}
