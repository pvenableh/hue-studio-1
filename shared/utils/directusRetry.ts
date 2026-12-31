/**
 * Retry options for server-side Directus reads. Directus answers 503
 * ("Under pressure") when its server is busy, and usually recovers within a
 * second: try up to 3 more times, waiting 0.2s, 0.4s, then 0.8s.
 *
 * Reads only: never use this for writes, a retry could create duplicates.
 */
const RETRIES = 3

export const directusRetry = {
  retry: RETRIES,
  retryStatusCodes: [429, 500, 502, 503, 504],
  retryDelay: ({ options }: { options: { retry?: number | false } }) =>
    200 * 2 ** (RETRIES - (Number(options.retry) || 0)),
}
