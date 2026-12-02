const isDev = process.env.NODE_ENV !== "production";
const devEval = isDev ? " 'unsafe-eval'" : "";

const shared = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
];

/**
 * The public site. Its pages are prerendered and cached, which rules out per-request nonces, so inline
 * scripts are allowed. CMS text reaches the page escaped (articles via the renderer, JSON-LD via jsonLdHtml).
 */
export const siteCsp = [
  ...shared,
  `script-src 'self' 'unsafe-inline'${devEval} https://www.googletagmanager.com https://challenges.cloudflare.com`,
  "img-src 'self' data: blob: https://www.google-analytics.com",
  "connect-src 'self' https://www.google-analytics.com https://www.googletagmanager.com https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
].join("; ");

/**
 * The CMS: script files from this site, and inline scripts only with this request's nonce, so a script
 * injected into a page cannot act as a signed-in editor. No 'strict-dynamic': the login page's prerendered
 * shell loads its chunks without a nonce. Previews may load cover and inline images from any https host.
 */
// React's fixed timing snippet, `requestAnimationFrame(function(){$RT=performance.now()});`, which the prerendered
// shell writes without a nonce. Allowed by its exact text; if React changes it, it is simply blocked again (harmless).
const reactTimingHash = "'sha256-7mu4H06fwDCjmnxxr/xNHyuQC6pLTHr4M2E4jXw5WZs='";

export function adminCsp(nonce: string) {
  return [...shared, `script-src 'self' 'nonce-${nonce}' ${reactTimingHash}${devEval}`, "img-src 'self' data: blob: https:", "connect-src 'self'"].join("; ");
}
