// Nouvelle fiche client : téléphone, identité, pays de résidence et pièce, saisis par l'agent
import { useState, type SubmitEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useMyAgency } from '../../../api/agency'
import { useCreateClient } from '../../../api/deskClients'
import { errorCode, errorMessage } from '../../../api/errors'
import { useCountries } from '../../../api/referentials'
import { Button, ButtonLink } from '../../../components/actions/Button'
import { Notice } from '../../../components/feedback/Notice'
import { useToast } from '../../../components/feedback/useToast'
import { focusFirstError } from '../../../components/forms/focusFirstError'
import { FormSheet } from '../../../components/forms/FormSection'
import { PageHead } from '../../../components/navigation/PageHead'
import { Sheet, SheetBody } from '../../../components/overlays/Sheet'
import { CustodyActions } from '../../../components/transfer/CustodyChain'
import { Page } from '../../../layout/Page'
import { KycFields } from '../../kyc/form/KycFields'
import { EMPTY_KYC, type KycForm } from '../../kyc/form/kycForm'
import { withPrefix } from '../../transfers/new/newTransfer'
import { cardErrors, missingFields, toIdentity, without } from './deskClient'

export function NewClientPage() {
  // numéro déjà cherché sans résultat
  const searched = (useLocation().state as { phone?: string } | null)?.phone ?? ''
  const [form, setForm] = useState<KycForm>(() => ({ ...EMPTY_KYC, phone: searched }))
  const [missing, setMissing] = useState<Record<string, string>>({})
  const { data: agency } = useMyAgency()
  const { data: countries = [] } = useCountries()
  const create = useCreateClient()
  const navigate = useNavigate()
  const toast = useToast()

  const prefix = countries.find((c) => c.code === agency?.country)?.phonePrefix ?? ''
  const phone = withPrefix(form.phone, prefix)
  const known = errorCode(create.error) === 'PHONE_ALREADY_USED'
  const errors = { ...cardErrors(create.error), ...missing }

  function set(key: keyof KycForm, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
    setMissing((m) => without(m, key))
    if (create.error) create.reset()
  }

  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const sheet = e.currentTarget
    const empty = missingFields(form)
    setMissing(empty)
    if (Object.keys(empty).length > 0) return focusFirstError(sheet)
    create.mutate(
      { phone, identity: toIdentity(form) },
      {
        onSuccess: (card) => {
          toast.show("Fiche créée. Joignez maintenant la carte d'identité.", 'ok')
          navigate(`/guichet/clients/${card.id}`, { replace: true })
        },
        onError: () => focusFirstError(sheet),
      },
    )
  }

  return (
    <Page narrow>
      <PageHead
        title="Nouveau client"
        meta="Recopiez la pièce d'identité que le client vous présente."
        back={{ to: '/guichet/clients', label: 'Clients' }}
      />
      <form onSubmit={submit} noValidate>
        <Sheet>
          <FormSheet>
            <KycFields form={form} set={set} countries={countries.filter((c) => c.active)} errors={errors} desk />
          </FormSheet>
          {known && (
            <SheetBody>
              <Notice
                tone="amber"
                live
                title="Ce client a déjà une fiche"
                actions={
                  <ButtonLink to="/guichet/clients" state={{ phone }} variant="primary" size="sm">
                    Ouvrir sa fiche
                  </ButtonLink>
                }
              >
                Le numéro {phone} est déjà enregistré.
              </Notice>
            </SheetBody>
          )}
          {create.error && !known && (
            <SheetBody>
              <Notice tone="red" live title="Fiche non enregistrée">
                {Object.keys(errors).length > 0 ? 'Vérifiez les champs signalés.' : errorMessage(create.error)}
              </Notice>
            </SheetBody>
          )}
          <CustodyActions text="Étape suivante : joindre la carte d'identité et consigner votre contrôle.">
            <Button type="submit" variant="gold" icon="check" busy={create.isPending}>
              Créer la fiche
            </Button>
          </CustodyActions>
        </Sheet>
      </form>
    </Page>
  )
}
