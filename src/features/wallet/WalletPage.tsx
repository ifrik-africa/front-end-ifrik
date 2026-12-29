// Mon portefeuille : solde, alertes (suspension, code PIN), retraits à confirmer, relevé
import { useState } from 'react'
import { errorMessage } from '../../api/errors'
import { useIdentityState } from '../../api/kyc'
import { useWallet, useWalletOperations } from '../../api/wallet'
import { Button, ButtonLink } from '../../components/actions/Button'
import { CounterLine } from '../../components/data/CounterLine'
import { Notice } from '../../components/feedback/Notice'
import { SkeletonBlock } from '../../components/feedback/Skeleton'
import { OperationsTable } from '../../components/ledger/OperationsTable'
import { PageHead } from '../../components/navigation/PageHead'
import { Sheet } from '../../components/overlays/Sheet'
import { Page } from '../../layout/Page'
import { formatAmount } from '../../utils/format'
import { countryLabel, PIN_STATUS, WALLET_STATUS } from '../../utils/labels'
import { KycBanner } from '../home/KycBanner'
import { ChangePinDialog } from './ChangePinDialog'
import { OpenWallet } from './OpenWallet'
import { WithdrawalsToConfirm } from './WithdrawalsToConfirm'

export function WalletPage() {
  const { data: wallet, error, isLoading } = useWallet()
  const identity = useIdentityState()
  const [page, setPage] = useState(0)
  const [pinDialog, setPinDialog] = useState(false)
  const operations = useWalletOperations(page)

  if (isLoading || wallet === undefined) {
    return (
      <Page narrow>
        <PageHead title="Mon portefeuille" />
        {error ? (
          <Notice tone="red" live title="Portefeuille indisponible">
            {errorMessage(error)}
          </Notice>
        ) : (
          <Sheet>
            <SkeletonBlock lines={4} />
          </Sheet>
        )}
      </Page>
    )
  }

  if (wallet === null) {
    return (
      <Page narrow>
        <PageHead title="Mon portefeuille" meta="Votre argent chez IFRIK, disponible chez nos agents et sur votre téléphone." />
        {identity === 'VALIDATED' ? <OpenWallet /> : <KycBanner status={identity} />}
      </Page>
    )
  }

  const usable = wallet.status === 'ACTIVE' && wallet.pinStatus === 'SET'

  return (
    <Page narrow>
      <PageHead
        title="Mon portefeuille"
        meta={`${wallet.holderName} · ${wallet.phone} · ${countryLabel(wallet.country)}`}
        actions={
          usable && (
            <>
              <ButtonLink to="/portefeuille/envoyer" variant="gold" icon="transfer">
                Envoyer
              </ButtonLink>
              <ButtonLink to="/portefeuille/payer" variant="ghost" icon="cash">
                Payer
              </ButtonLink>
            </>
          )
        }
      />

      {wallet.status === 'SUSPENDED' && (
        <Notice tone="red" title="Portefeuille suspendu">
          Les opérations sont bloquées. Contactez IFRIK pour le réactiver.
        </Notice>
      )}
      {wallet.pinStatus === 'BLOCKED' && (
        <Notice tone="red" title="Code PIN bloqué">
          Trois codes faux ont été saisis. IFRIK doit le réinitialiser après avoir vérifié votre identité.
        </Notice>
      )}
      {wallet.pinStatus === 'TO_CHOOSE' && wallet.status === 'ACTIVE' && (
        <Notice
          tone="gold"
          title="Choisissez un nouveau code PIN"
          actions={
            <Button variant="primary" size="sm" onClick={() => setPinDialog(true)}>
              Choisir mon code
            </Button>
          }
        >
          Votre code a été réinitialisé par IFRIK.
        </Notice>
      )}

      <CounterLine
        label="Mon portefeuille"
        counters={[
          { label: 'Solde disponible', value: formatAmount(wallet.balanceXaf), unit: 'FCFA' },
          { label: 'Portefeuille', value: WALLET_STATUS[wallet.status], warn: wallet.status !== 'ACTIVE' },
          { label: 'Code PIN', value: PIN_STATUS[wallet.pinStatus], warn: wallet.pinStatus === 'BLOCKED' },
        ]}
      />

      <WithdrawalsToConfirm />

      <Notice
        title="Déposer ou retirer des espèces"
        actions={
          wallet.pinStatus === 'SET' && (
            <Button variant="ghost" size="sm" icon="lock" onClick={() => setPinDialog(true)}>
              Changer mon code PIN
            </Button>
          )
        }
      >
        Rendez-vous chez un agent IFRIK avec votre téléphone. Pour un retrait, vous confirmez ici avec votre code PIN.
      </Notice>

      <Sheet title="Relevé" hint="Du plus récent au plus ancien">
        {operations.error && (
          <div className="sheet__body">
            <Notice tone="red" live title="Relevé indisponible">
              {errorMessage(operations.error)}
            </Notice>
          </div>
        )}
        {operations.isLoading && <SkeletonBlock lines={4} />}
        {operations.data && <OperationsTable data={operations.data} caption="Relevé du portefeuille" onPage={setPage} />}
      </Sheet>

      {pinDialog && <ChangePinDialog wallet={wallet} onClose={() => setPinDialog(false)} />}
    </Page>
  )
}
