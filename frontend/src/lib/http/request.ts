import { decodeBody } from "./decodeBody"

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
  headers.set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOnsiaWQiOjIwfSwiZXhwIjoxNzk4MTk5MTczfQ.zCn31J7yWtyPJHppfozIIDOVeRWZ18aNVn_1fVM6OaM')
  if(body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(joinUrl(BASE_URL, path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body) 
  })

  const decoded = await decodeBody(response)

  if(!response.ok) {
    throw new Error(`Request failed: ${response.status}`)
  }

  console.log(decoded)

  switch(decoded.type) {
    case 'json':
      return decoded.value as T
    case 'text':
      return undefined as T
    default:
      throw new Error('The server sent the response that is not JSON')
  }
}