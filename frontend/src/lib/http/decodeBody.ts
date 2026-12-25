export type DecodedBody =
| { type: 'empty' }
| { type: 'json'; value: unknown }
| { type: 'text'; value: unknown }
| { type: 'invalid_json'; value: string  }

function isJsonContentType(contentType: string | null): boolean{
  const mediaType = (contentType ?? '').split(';')[0].trim().toLowerCase()
  return mediaType === 'application/json' || mediaType.endsWith('+json')
}

export async function decodeBody(response: Response): Promise<DecodedBody> {
  const text = await response.text()

  if(text.length == 0) {
    return { type: 'empty' }
  }

  if(!isJsonContentType(response.headers.get('content-type'))) {
    return { type: 'text', value: text }
  }

  try {
    return { type: 'json', value: JSON.parse(text) as unknown }
  } catch {
    return { type: 'invalid_json', value: text }
  }
}