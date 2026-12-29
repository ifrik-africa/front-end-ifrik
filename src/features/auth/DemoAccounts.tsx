// Comptes de démonstration du backend (mots de passe et code PIN définis dans son .env)
import { Sheet } from '../../components/overlays/Sheet'
import './DemoAccounts.css'

const ACCOUNTS = [
  { login: 'jean.m@demo.ifrik.test', label: 'Client, identité validée, portefeuille' },
  { login: 'amina.d@demo.ifrik.test', label: 'Client, dossier soumis' },
  { login: 'marie.k@demo.ifrik.test', label: 'Cliente marchande (code 100001)' },
  { login: 'partenaire.ndjamena@demo.ifrik.test', label: 'Super partenaire, Tchad' },
  { login: 'agent.moundou@demo.ifrik.test', label: 'Agent, Moundou' },
  { login: 'partenaire.douala@demo.ifrik.test', label: 'Super partenaire, Cameroun' },
  { login: 'agent.yaounde@demo.ifrik.test', label: 'Agent, Yaoundé' },
  { login: 'operateur@demo.ifrik.test', label: 'Opérateur' },
  { login: 'admin@demo.ifrik.test', label: 'Administrateur' },
]

interface DemoAccountsProps {
  /** compte en cours d'ouverture */
  pending: string | null
  onPick: (login: string) => void
}

export function DemoAccounts({ pending, onPick }: DemoAccountsProps) {
  return (
    <Sheet as="aside" title="Comptes de démonstration" hint="Cliquez pour vous connecter avec ce compte.">
      <ul className="parties">
        {ACCOUNTS.map((a) => (
          <li key={a.login}>
            <button
              type="button"
              className="demo-login"
              disabled={pending !== null}
              aria-busy={pending === a.login || undefined}
              onClick={() => onPick(a.login)}
            >
              <strong className="mono">{a.login}</strong>
            </button>
            <span>{a.label}</span>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
