// Message d'un refus lié au code PIN : essais restants, blocage
import { ApiError, errorMessage } from '../../api/errors'

export function pinErrorMessage(err: unknown): string | null {
  if (!err) return null
  if (err instanceof ApiError && err.code === 'INVALID_PIN') {
    const left = err.problem.attemptsLeft
    return typeof left === 'number'
      ? `Code PIN incorrect. Il vous reste ${left} essai${left > 1 ? 's' : ''}.`
      : 'Code PIN incorrect.'
  }
  if (err instanceof ApiError && err.code === 'PIN_BLOCKED') {
    return 'Code PIN bloqué après 3 erreurs. Contactez IFRIK pour le réinitialiser.'
  }
  return errorMessage(err)
}
