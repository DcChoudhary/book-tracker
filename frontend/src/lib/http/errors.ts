export type ApiErrorKind = 
| 'network' // fetch rejected: server unreachable, offline, blocked bu CORS
| 'http' // the server answered with the non 2xx status
| 'invalid_response' // 2xx but the body was not json

export interface ApiErrorInit {
  kind: ApiErrorKind
  message: string
  code: string
  status?: number
  cause?: unknown
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly code: string
  readonly status: number | undefined

  constructor(init: ApiErrorInit) {
    super(init.message, { cause: init.cause })
    this.name = 'ApiError'
    this.kind = init.kind
    this.code = init.code
    this.status = init.status
  }
}

export function isApiError(error: unknown): error is ApiError{
  return error instanceof ApiError
}