
import { ApiError } from "./errors";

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

export function normalizeHttpError(status: number, headerRequestId?: string): ApiError {
  return new ApiError({
    kind: 'http',
    status,
    code: codeFromStatus(status),
    message: messageFromStatus(status),
    requestId: headerRequestId
  })
}