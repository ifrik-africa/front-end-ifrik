// Erreurs de l'API : lecture du code, du message et des erreurs par champ
import type { ApiProblem, ErrorCode } from './types'

export class ApiError extends Error {
  readonly problem: ApiProblem

  constructor(problem: ApiProblem) {
    super(problem.detail ?? 'Une erreur inattendue est survenue.')
    this.name = 'ApiError'
    this.problem = problem
  }

  get code(): ErrorCode | undefined {
    return this.problem.code
  }

  get status(): number {
    return this.problem.status
  }
}

interface FetchResult<D> {
  data?: D
  error?: unknown
  response: Response
}

/** renvoie les données ou lève une ApiError */
export function unwrap<D>(result: FetchResult<D>): D {
  const { data, error, response } = result
  if (error !== undefined || !response.ok) {
    const problem =
      error && typeof error === 'object' && 'status' in error
        ? (error as ApiProblem)
        : { status: response.status, detail: undefined }
    throw new ApiError(problem)
  }
  return data as D
}

export function errorCode(err: unknown): ErrorCode | undefined {
  return err instanceof ApiError ? err.code : undefined
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.problem.detail ?? 'Une erreur inattendue est survenue.'
  if (err instanceof TypeError) return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
  return 'Une erreur inattendue est survenue.'
}

/** erreurs par champ : clé = nom du champ renvoyé par l'API (ex. beneficiary.phone) */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError)) return {}
  const out: Record<string, string> = {}
  for (const issue of err.problem.errors ?? []) out[issue.field] ??= issue.message
  return out
}

/** erreurs qui ne sont rattachées à aucun champ du formulaire */
export function isGlobalError(err: unknown, knownFields: string[]): boolean {
  if (!err) return false
  const fields = Object.keys(fieldErrors(err))
  return fields.length === 0 || fields.some((f) => !knownFields.includes(f))
}
