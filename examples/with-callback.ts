/**
 * Example: Payment URI with a callback URL (server-side confirmation).
 *
 * When the user's wallet signs the transaction, it POSTs the signed XDR
 * to your callback endpoint, allowing server-side confirmation.
 *
 * Run:  npx ts-node examples/with-callback.ts
 */
import { StellarPayLink } from '../src';

const uri = StellarPayLink.generatePaymentUri({
  destination: 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP',
  amount: '100.00',
  assetCode: 'USDC',
  assetIssuer: 'GBBD47IF6LWK7P7MDEVSCWTTCJM42UWARQ3RLUFQZRQCLRKLBWBHYFGA',
  memo: 'Subscription renewal',
  callback: 'https://shop.example.com/stellar/callback',
  msg: 'Thanks for your payment! Your subscription will be renewed immediately.',
  originDomain: 'shop.example.com',
});

console.log('Payment URI with callback:');
console.log(uri);
