// Envoi refusé : amène l'écran et le curseur au premier champ signalé, souvent hors de vue sur un téléphone
export function focusFirstError(form: HTMLElement) {
  requestAnimationFrame(() => {
    const field = form.querySelector<HTMLElement>('[aria-invalid="true"]')
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
}
