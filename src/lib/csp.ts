/**
 * Content-Security-Policy for every page, built per request by the proxy.
 *
 * Scripts need the per-request nonce: Next.js adds it to its own script tags, and
 * the root layout adds it to the inline theme script. 'strict-dynamic' lets those
 * trusted scripts load the app's chunks. Styles allow 'unsafe-inline' because React
 * and the chart library set style attributes, which nonces can't cover.
 * The browser talks only to this site and the Supabase project.
 */
export function buildCsp(nonce: string, supabaseUrl: string, isDev: boolean): string {
  const directives = [
    "default-src 'self'",
    // React's dev tooling uses eval; production never does.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${new URL(supabaseUrl).origin}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (!isDev) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

export function generateNonce(): string {
  return btoa(crypto.randomUUID());
}
