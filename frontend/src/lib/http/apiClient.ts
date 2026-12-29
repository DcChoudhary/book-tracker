import { HttpClient } from "./httpClient";

function resolveBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL

  if(fromEnv) {
    return fromEnv
  }

  if(import.meta.env.DEV) {
    return 'http://localhost:3000/api/v1'
  }

  throw new Error('VITE_API_BASE_URL must be set for the production builds')
}

export const apiClient = new HttpClient({ baseUrl: resolveBaseUrl()})
