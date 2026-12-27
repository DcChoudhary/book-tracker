import { decodeBody } from './src/lib/http/decodeBody'
import { ApiError } from './src/lib/http/errors'

const cases: [string, Response][] = [
  ['empty 204', new Response(null, { status: 204 })],
  ['blank 429 html', new Response('', { status: 429, headers: { 'content-type': 'text/html' } })],
  ['json', new Response('{"a":1}', { headers: { 'content-type': 'application/json; charset=utf-8' } })],
  ['problem+json', new Response('{"a":1}', { headers: { 'content-type': 'application/problem+json' } })],
  ['html page', new Response('<h1>oops</h1>', { headers: { 'content-type': 'text/html' } })],
  ['broken json', new Response('{"a":', { headers: { 'content-type': 'application/json' } })],
]

for (const [name, response] of cases) {
  console.log(name.padEnd(16), JSON.stringify(await decodeBody(response)))
}

console.log("+++++++++++++++++")

for (const [name] of cases) {
  console.log(name.padEnd(16), JSON.stringify(new ApiError({ kind: 'http', code: 'x', message: 'hello', status: 404 })))
}


