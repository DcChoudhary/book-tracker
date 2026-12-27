import { HttpClient } from './src/lib/http/httpClient'

const seen: string[] = []
const fakeFetch: typeof fetch = async (input, init) => {
  seen.push(`${init?.method} ${String(input)}`)
  return new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } })
}

const client = new HttpClient({ baseUrl: 'http://example.com.test/api/v1', fetch: fakeFetch })

console.log(await client.request('/books'))
console.log(await client.request('/books/6', { method: 'DELETE' }))
console.log(seen)