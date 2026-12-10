/**
 * Middleware attaching strict CSP, HSTS, framing, and MIME-sniffing headers to every response.
 * @see SECURITY.md
 */
import type { MiddlewareHandler } from 'hono';
import { SECURITY_HEADERS } from '../config/security-policy.js';

/** Apply hardened HTTP security headers to all outgoing responses. */
export const securityHeadersMiddleware: MiddlewareHandler = async (context, next) => {
  await next();
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    context.header(header, value);
  }
};
