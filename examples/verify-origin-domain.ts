/**
 * Example: Verify that a domain's stellar.toml declares URI_REQUEST_SIGNING_KEY.
 *
 * Use this before trusting a payment link that includes an origin_domain parameter.
 *
 * Run:  npx ts-node examples/verify-origin-domain.ts
 */
import { verifyOriginDomain } from '../src';

async function main(): Promise<void> {
  // Replace with a real domain that hosts a stellar.toml
  const domain = 'lobstr.co';

  console.log(`Verifying origin domain: ${domain}...`);
  const result = await verifyOriginDomain(domain);

  if (result.valid) {
    console.log('✓ Domain is valid');
    console.log('  Signing key:', result.signingKey);
  } else {
    console.warn('✗ Verification failed:', result.message);
  }
}

main().catch(console.error);
