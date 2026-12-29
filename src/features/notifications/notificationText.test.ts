import { describe, expect, it } from 'vitest'
import type { Notification } from '../../api/types'
import { notificationText } from './notificationText'

const notif = (type: Notification['type'], params: Record<string, unknown> = {}): Notification => ({
  id: '1',
  type,
  params,
  read: false,
  readAt: null,
  createdAt: '2026-12-22T10:00:00Z',
})

describe('notifications', () => {
  it("mène à l'espace de l'agence selon le rôle", () => {
    const n = notif('UV_REQUEST_APPROVED', { amountXaf: 500000 })
    expect(notificationText(n, 'SUPER_PARTNER').to).toBe('/partenaire/uv')
    expect(notificationText(n, 'AGENT').to).toBe('/guichet/uv')
  })

  it('envoie le super partenaire vers ses agents quand un solde est bas', () => {
    const n = notif('UV_BALANCE_LOW', { agencyCode: 'AGT-0004', balanceXaf: 1000 })
    expect(notificationText(n, 'SUPER_PARTNER')).toMatchObject({
      title: 'Solde UV bas · AGT-0004',
      to: '/partenaire/agents',
    })
  })

  it('demande au client de confirmer un retrait', () => {
    const t = notificationText(
      notif('WALLET_WITHDRAWAL_TO_CONFIRM', { amountXaf: 3000, counterparty: 'Agent Yaoundé' }),
      'CLIENT',
    )
    expect(t.to).toBe('/portefeuille')
    expect(t.text?.replace(/[\u202f\u00a0]/g, ' ')).toBe(
      'Agent Yaoundé vous propose un retrait de 3 000 FCFA. Confirmez avec votre code PIN.',
    )
  })
})
