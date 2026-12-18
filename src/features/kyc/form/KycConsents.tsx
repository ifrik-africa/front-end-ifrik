// Consentements requis ; un consentement accepté ne peut plus être retiré ici
import type { ConsentAcceptance } from '../../../api/types'
import { Checkbox } from '../../../components/forms/Checkbox'
import { FieldError } from '../../../components/forms/Field'
import { FormSection } from '../../../components/forms/FormSection'
import { CONSENT } from '../../../utils/labels'
import { consentKey } from './kycForm'

interface KycConsentsProps {
  required: ConsentAcceptance[]
  accepted: Set<string>
  checked: Set<string>
  onToggle: (key: string, on: boolean) => void
  errors: Record<string, string>
}

export function KycConsents({ required, accepted, checked, onToggle, errors }: KycConsentsProps) {
  return (
    <FormSection n={5} title="Consentements" last>
      {required.map((c) => {
        const key = consentKey(c)
        const error = errors[`consents.${c.code}`]
        return (
          <div key={key} className={error ? 'field is-invalid' : 'field'}>
            <Checkbox
              checked={accepted.has(key) || checked.has(key)}
              disabled={accepted.has(key)}
              onChange={(e) => onToggle(key, e.target.checked)}
            >
              {CONSENT[c.code] ?? c.code}
            </Checkbox>
            {error && <FieldError>{error}</FieldError>}
          </div>
        )
      })}
    </FormSection>
  )
}
