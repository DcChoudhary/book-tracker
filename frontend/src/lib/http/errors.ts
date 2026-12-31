export type ApiErrorKind = 
| 'network' // fetch rejected: server unreachable, offline, blocked bu CORS
| 'http' // the server answered with the non 2xx status
| 'invalid_response' // 2xx but the body was not json
| 'contract' // 2xx and valid json, but not the shape we expect

/** Field name -> messages, e.g. { title: ["can't be blank"] } */
export type FieldErrors =  Record<string, string[]>

export interface ApiErrorInit {
  kind: ApiErrorKind
  message: string
  code: string
  status?: number
  messages?: string[]
  fieldErrors?: FieldErrors
  requestId?: string
  cause?: unknown
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly code: string
  readonly status: number | undefined

  readonly messages: string[]
  readonly fieldErrors: FieldErrors
  readonly requestId: string | undefined

  constructor(init: ApiErrorInit) {
    super(init.message, { cause: init.cause })
    this.name = 'ApiError'
    this.kind = init.kind
    this.code = init.code
    this.status = init.status

    this.messages = init.messages ?? []
    this.fieldErrors = init.fieldErrors ?? {}
    this.requestId = init.requestId
  }
}

export function isApiError(error: unknown): error is ApiError{
  return error instanceof ApiError
}