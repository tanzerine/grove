/**
 * CORS headers for POST /api/track, the one endpoint other people's pages beacon
 * to (embed.js, the MCP beacon snippet, oveners.com's own article page).
 *
 * The origin is ECHOED with credentials allowed, never `*`. navigator.sendBeacon
 * always sends in credentials mode "include", and a browser refuses a wildcard
 * for a credentialed request: with `application/json` the preflight failed and
 * the event was dropped, while sendBeacon still returned true and nothing was
 * logged anywhere. Every cross-origin read was lost that way.
 *
 * Echoing any origin is safe HERE because the endpoint never reads a cookie or
 * session: it returns only `{ ok }`, and lib/analytics/track validates the ids.
 * Do not copy this onto a route that authenticates by cookie.
 */
export function trackCorsHeaders(origin: string | null | undefined): Record<string, string> {
  return {
    ...(origin
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' }
      : { 'Access-Control-Allow-Origin': '*' }),
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
