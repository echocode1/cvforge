import { ApiRequestError } from '@cvforge/api-client';

/**
 * A message that is safe to show a visitor. Server messages are already plain English, except the
 * rate limiter's; network failures (status 0) get one clear line instead of axios' wording.
 */
export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiRequestError) {
    if (error.statusCode === 0)
      return 'Could not reach the server. Check your connection and try again.';
    if (error.statusCode === 429 && error.message.startsWith('ThrottlerException'))
      return 'Too many attempts. Wait a minute, then try again.';
    return error.message || fallback;
  }
  return fallback;
}
