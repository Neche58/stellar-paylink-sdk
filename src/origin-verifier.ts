import type { OriginVerificationResult } from './types';
import { STELLAR_KEY_REGEX } from './constants';

/**
 * Fetches the `stellar.toml` for a given domain and checks whether it declares
 * a `URI_REQUEST_SIGNING_KEY`, as required by SEP-0007 origin domain verification.
 *
 * This function performs a network request and is intended for use in Node.js
 * server environments or browser contexts where CORS is permissive.
 *
 * @param domain - The origin domain to verify (e.g. "shop.example.com").
 * @returns A promise resolving to an `OriginVerificationResult`.
 *
 * @example
 * ```ts
 * import { verifyOriginDomain } from '@stellar/paylink-sdk';
 *
 * const result = await verifyOriginDomain('shop.example.com');
 * if (result.valid) {
 *   console.log('Signing key:', result.signingKey);
 * } else {
 *   console.warn(result.message);
 * }
 * ```
 */
export async function verifyOriginDomain(domain: string): Promise<OriginVerificationResult> {
  if (!domain || domain.trim().length === 0) {
    return { valid: false, message: 'Domain must be a non-empty string.' };
  }

  const tomlUrl = `https://${domain}/.well-known/stellar.toml`;

  let responseText: string;
  try {
    const response = await fetch(tomlUrl);
    if (!response.ok) {
      return {
        valid: false,
        message: `stellar.toml not found at ${tomlUrl} (HTTP ${response.status}).`,
      };
    }
    responseText = await response.text();
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    return {
      valid: false,
      message: `Failed to fetch stellar.toml from ${tomlUrl}: ${reason}`,
    };
  }

  // Extract URI_REQUEST_SIGNING_KEY from the TOML text.
  // Full TOML parsing is intentionally avoided to keep the SDK dependency-free.
  const match = responseText.match(/URI_REQUEST_SIGNING_KEY\s*=\s*"([^"]+)"/);
  if (!match) {
    return {
      valid: false,
      message: `stellar.toml at ${domain} does not declare URI_REQUEST_SIGNING_KEY.`,
    };
  }

  const signingKey = match[1].trim();
  if (!STELLAR_KEY_REGEX.test(signingKey)) {
    return {
      valid: false,
      message: `URI_REQUEST_SIGNING_KEY "${signingKey}" is not a valid Stellar public key.`,
    };
  }

  return {
    valid: true,
    signingKey,
    message: `Domain ${domain} has a valid URI_REQUEST_SIGNING_KEY.`,
  };
}
