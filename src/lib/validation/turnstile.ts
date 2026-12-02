import "server-only";

/**
 * Checks a Cloudflare Turnstile token. Off (always passes) unless both keys are set, so local
 * development and CI need no Cloudflare account.
 */
export async function passesTurnstile(token: string | undefined, ip: string, fetcher: typeof fetch = fetch) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()) return true;
  if (!token) return false;
  try {
    const response = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, ...(ip !== "local" ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(5000),
    });
    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch (error) {
    // Cloudflare unreachable: let the lead through rather than lose a real family; the hourly limit still applies.
    console.error("[leads] Turnstile check failed, allowing the lead:", error instanceof Error ? error.message : error);
    return true;
  }
}
