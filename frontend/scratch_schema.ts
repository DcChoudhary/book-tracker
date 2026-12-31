import { booksSchema } from './src/features/books/bookSchemas'
import { HttpClient } from './src/lib/http/HttpClient'
import { isApiError } from './src/lib/http/errors'
import type { ZodError } from 'zod'

const goodBook = {
  id: 6, title: 'First Books', author: 'Deepak Choudhary', status: 'want_to_read', rating: '0.0',
  created_at: '2026-12-24T02:00:44.669Z', updated_at: '2026-12-24T02:00:44.669Z', user_id: 18,
}

const bodies: [string, unknown][] = [
  ['good response', [goodBook]],
  ['unknown status', [{ ...goodBook, status: 'reading' }]],
  ['id is a string', [{ ...goodBook, id: '6' }]],
  ['title missing', [{ ...goodBook, title: undefined }]],
  ['rating not numeric', [{ ...goodBook, rating: 'abc' }]],
  ['not an array', goodBook],
]

for (const [name, body] of bodies) {
  const fake: typeof fetch = async () =>
    new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
  const client = new HttpClient({ baseUrl: 'http://api.test', fetch: fake })
  try {
    const books = await client.request('/books', { schema: booksSchema })
    console.log(name.padEnd(20), 'OK     rating:', books[0]?.rating, typeof books[0]?.rating)
  } catch (error) {
    if (!isApiError(error)) throw error
    const issue = (error.cause as ZodError).issues[0]
    console.log(name.padEnd(20), error.kind.padEnd(8), 'path:', JSON.stringify(issue?.path), '-', issue?.message)
  }
}