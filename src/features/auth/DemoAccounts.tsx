// Comptes de démonstration du backend (mots de passe définis dans son .env)
import { Sheet } from '../../components/overlays/Sheet'

const ACCOUNTS = [
  { login: 'jean.m@demo.ifrik.test', label: 'Client, identité validée' },
  { login: 'amina.d@demo.ifrik.test', label: 'Client, dossier soumis' },
  { login: 'operateur@demo.ifrik.test', label: 'Opérateur' },
  { login: 'admin@demo.ifrik.test', label: 'Administrateur' },
]

export function DemoAccounts({ onPick }: { onPick: (login: string) => void }) {
  return (
    <Sheet as="aside" title="Comptes de démonstration" hint="Cliquez pour remplir l'identifiant.">
      <ul className="parties">
        {ACCOUNTS.map((a) => (
          <li key={a.login}>
            <button type="button" className="th-sort" onClick={() => onPick(a.login)}>
              <strong className="mono">{a.login}</strong>
            </button>
            <span>{a.label}</span>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
