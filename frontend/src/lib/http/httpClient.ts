import { decodeBody } from "./decodeBody";
import type { DecodedBody } from "./decodeBody";
import { ApiError } from "./errors";
import { normalizeHttpError } from "./normalizeHttpError";

export interface HttpClientConfig {
  baseUrl: string
  fetch?: typeof fetch
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  body?: unknown
}

function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/\/+$/, '')}`
}

export class HttpClient {
  readonly #config: HttpClientConfig

  constructor(config: HttpClientConfig) {
    this.#config = config
  }

  async request<T>(path :string, options :RequestOptions = {}): Promise<T> {
    const { method = 'GET', body } = options

    const headers = new Headers({ Accept: 'application/json' })
    // Remove it once authentication is in place
    headers.set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOnsiaWQiOjIxfSwiZXhwIjoxNzk4Mzc2MDczfQ.ZPKnrTF-QYjUcjmqF3P6dW0iMRzkLIICtVOVkiTVnE8')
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
      throw normalizeHttpError(
        response.status, 
        decoded, 
        response.headers.get('x-request-id') ?? undefined
      )
    }

    switch(decoded.type) {
      case 'json':
        return decoded.value as T
      case 'text':
        return undefined as T
      default:
        throw new ApiError({
          kind: 'invalid_response',
          code: 'invalid_response',
          message: 'The server sent an unexpected response, please try later.',
          status: response.status
        })
    }
  }
}
