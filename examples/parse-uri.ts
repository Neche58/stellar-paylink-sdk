/**
 * Example: Parse an existing web+stellar URI back into its component options.
 *
 * Useful for auditing, displaying, or verifying payment links you receive.
 *
 * Run:  npx ts-node examples/parse-uri.ts
 */
import { StellarPayLink } from '../src';

const existingUri =
  'web+stellar:pay?destination=GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP' +
  '&amount=50.00&asset_code=USDC' +
  '&asset_issuer=GBBD47IF6LWK7P7MDEVSCWTTCJM42UWARQ3RLUFQZRQCLRKLBWBHYFGA' +
  '&memo=Order%20%231234&memo_type=MEMO_TEXT';

const parsed = StellarPayLink.parseUri(existingUri);

console.log('Parsed payment options:');
console.log(JSON.stringify(parsed, null, 2));
