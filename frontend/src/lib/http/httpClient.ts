import type * as z from 'zod'

import { decodeBody } from "./decodeBody";
import type { DecodedBody } from "./decodeBody";
import { ApiError } from "./errors";
import { normalizeHttpError } from "./normalizeHttpError";

export interface HttpClientConfig {
  baseUrl: string
  fetch?: typeof fetch
}

export interface AuthHandlers {
  getAccessToken?: () => string | null | undefined
  onUnauthorized?: () => void
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  body?: unknown,
  skipAuth?: boolean
}

function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/\/+$/, '')}`
}

export class HttpClient {
  readonly #config: HttpClientConfig
  #handlers: AuthHandlers = {}

  constructor(config: HttpClientConfig) {
    this.#config = config
  }

  setAuthHandlers(handler: AuthHandlers): void {
    this.#handlers = handler
  }

  request<S extends z.ZodType>(
    path: string,
    options: RequestOptions & { schema: S },
  ): Promise<z.output<S>>
  request(path: string, options?: RequestOptions): Promise<void>
  async request(
    path: string,
    options: RequestOptions & { schema?: z.ZodType } = {},
  ): Promise<unknown> {
    const { method = 'GET', body, skipAuth = false, schema } = options
    const headers = new Headers({ Accept: 'application/json' })
    
    // Remove it once authentication is in place
    // headers.set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOnsiaWQiOjIxfSwiZXhwIjoxNzk4Mzc2MDczfQ.ZPKnrTF-QYjUcjmqF3P6dW0iMRzkLIICtVOVkiTVnE8')

    if(!skipAuth) {
      const token = this.#handlers.getAccessToken?.()
      if(token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
    }

    if(body !== undefined) {
      headers.set('Content-Type', 'application/json')
    }

    const payload = body  === undefined ? undefined : JSON.stringify(body)
    const doFetch = this.#config.fetch ?? ((input, init) => globalThis.fetch(input, init))

    let response: Response
    let decoded: DecodedBody
    
    try {
      response = await doFetch(joinUrl(this.#config.baseUrl, path), {
        method,
        headers,
        body: payload
      })
      decoded = await decodeBody(response)
    } catch(error) {
      throw new ApiError({
        kind: 'network',
        code: 'network_code',
        message: 'We could not reach your server. Check your connection and try again.',
        cause: error
      })
    }

    if(!response.ok) {
      const error = normalizeHttpError(
        response.status, 
        decoded, 
        response.headers.get('x-request-id') ?? undefined
      )

      if(response.status == 401 && !skipAuth) {
        this.#handlers.onUnauthorized?.()
      }

      throw error
    }

    if (!schema) {
      return undefined
    }

    if(decoded.type === 'text' || decoded.type === 'invalid_json') {
      throw new ApiError({
        kind: 'invalid_response',
        code: 'invalid_response',
        message: 'The server sent an unexpected response, please try later.',
        status: response.status
      })
    }

    const result = schema.safeParse(decoded.type === 'json' ? decoded.value : undefined)
    if(!result.success) {
      throw new ApiError({
        kind: 'contract',
        code: 'contract_violation',
        status: response.status,
        message: 'The server sent an unexpected response, Please try again later.',
        cause: result.error, //the ZodError: which field, what was expected, what arrived
      })
    }

  }
}
