import { decodeBody } from "./decodeBody"
import type { DecodedBody } from "./decodeBody"
import { ApiError } from "./errors"

function resolveBaseUrl() {
  const fromEnv = import.meta.env.VITE_API_BASE_URL

  if (fromEnv) {
    return fromEnv
  }

  if (import.meta.env.DEV) {
    return 'http://localhost:3000/api/v1/'
  }

  throw new Error("VITE_API_BASE_URL must be set for the production builds")
}

const BASE_URL = resolveBaseUrl()

function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/\/+$/, '')}`
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  body?: unknown
}

export async function request<T>(path :string, options :RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options

  const headers = new Headers({ Accept: 'application/json' })
  // Remove it once authentication is in place
  headers.set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOnsiaWQiOjIwfSwiZXhwIjoxNzk4MzUxNTAzfQ.iWCwP6Z8hUs0YNIXvTZFc4tBBDwBn9aOLhq_fF9WGXY')
  if(body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  let decoded: DecodedBody
  
  const payload = body  === undefined ? undefined : JSON.stringify(body)

  try {
    response = await fetch(joinUrl(BASE_URL, path), {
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
    throw new ApiError({
      kind: 'http',
      code: `http_${response.status}`,
      status: response.status,
      message: `Request failed ${response.status}`
    })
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