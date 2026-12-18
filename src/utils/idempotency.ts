// Clé d'idempotence : la même demande rejouée ne crée pas de doublon côté API
export function newIdempotencyKey(): string {
  return crypto.randomUUID()
}
