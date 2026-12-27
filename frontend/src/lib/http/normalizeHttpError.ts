
import { ApiError } from "./errors";
import type { DecodedBody } from "./decodeBody";
import type { FieldErrors } from "./errors";

function isRecord(value: unknown): value is Record<string, unknown>{
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[]{
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isFieldErrors(value: Record<string, unknown>): value is FieldErrors {
  const entries = Object.entries(value)
  return entries.length > 0 && entries.every(([,message]) => isStringArray(message))
}

function codeFromStatus(status: number): string {
  switch(status) {
    case 400:
      return 'bas_request'
    case 401:
      return 'unauthenticated'
    case 403:
      return 'forbidden'
    case 404:
      return 'not_found'
    case 409:
      return 'conflict'
    case 422:
      return 'unprocessable_entity'
    case 429:
      return 'rate_limited'
    default:
      return status >= 500 ? 'internal_error' : `http_status`
  }
}

function messageFromStatus(status: number): string {
  switch(status) {
    case 400:
      return 'The request was invalid.'
    case 401:
      return 'Please signin to continue.'
    case 403:
      return "You don't have permission to do that."
    case 404:
      return "We couldn't find what you were looking for."
    case 422:
      return 'Some of the information you entered is not valid.'
    case 429:
      return 'Too many request. Please wait for a moment and try again.'
    default: 
      return status >= 500
      ? 'Something went wrong on our side. please try again later'
      : 'The request could not be complete'
  }
}

export function normalizeHttpError(
  status: number,
  body: DecodedBody,
  headerRequestId?: string
): ApiError {
  const base = { kind: 'http', status, requestId: headerRequestId } as const

  if(body.type === 'json' && isRecord(body.value)) {
    const json = body.value

    // Rule 1: { error: { code, message, request_id } }  (404 and 500 from ErrorsController)
    if (
      isRecord(json.error) && 
      typeof json.error.code == 'string' && 
      typeof json.error.message === 'string'
    ) {
      return new ApiError({
        kind: 'http',
        status,
        code: json.error.code,
        message: json.error.message,
        requestId: typeof json.error.request_id === 'string' ? json.error.request_id : headerRequestId
      })
    }
  
    // Rule 2: { error: 'Text'} (401)
    if(typeof json.error === 'string') {
      return new ApiError({ ...base, code: codeFromStatus(status), message: json.error })
    }

    // Rule: 3 { error: ['text', ...] } (register 422)
    if(isStringArray(json.error) && json.error.length > 0) {
      return new ApiError({
        ...base, 
        code: codeFromStatus(status), 
        message: json.error.join(' '), 
        messages: json.error
      })
    }

    // Rule 4: {message: 'text'} (login 422)
    if(typeof json.message === 'string') {
      return new ApiError({...base, code: codeFromStatus(status), message: json.message})
    }

    // Rule 5: { title: ["can't be blank"], rating: [...] }  (books 422)
    // Deliberately last: it is the loosest shape. { error: ["text"] } also looks like "a field
    // called error with a list of messages", so rule 3 must get the first chance at it.
    if(isFieldErrors(json)) {
      return new ApiError({
        ...base,
        code: codeFromStatus(status),
        message: messageFromStatus(status),
        fieldErrors: json,
      })
    }
  }

  return new ApiError({
    kind: 'http',
    status,
    code: codeFromStatus(status),
    message: messageFromStatus(status),
    requestId: headerRequestId
  })
}