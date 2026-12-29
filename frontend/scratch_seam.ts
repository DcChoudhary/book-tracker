import { HttpClient } from './src/lib/http/httpClient'

const seen: Request[] = []
const unauthorized: typeof fetch = async(input, init) => {
  seen.push(new Request(String(input), init))
  return new Response('{"error": "Authenticate is required"}', 
    { status: 401,
      headers: { 'Content-type': 'application/json' }
    }
  )
}

let token: string | null = null
let calls = 0

const client = new HttpClient({baseUrl: 'http://example.com/api/v1', fetch: unauthorized})
client.setAuthHandlers({ getAccessToken: () => token, onUnauthorized: () => { calls += 1 } })

async function attempt(label: string, path: string, skipAuth = false) {
  try { await client.request(path,{ skipAuth }) } catch { /* 401  */ }

  const header = seen.at(-1)?.headers.get('authorization')
  console.log(label.padEnd(34), 'Authorization:', String(header).padEnd(14), "onUnauthorized calls so far:", calls)
}


await attempt('signed out, normal request', '/books')
token = 'abc123'
await attempt('signed in, normal request', '/books')
await attempt('signed in, skipAuth(login)', '/sessions', true)
token = null
await attempt('signed out again', '/books')