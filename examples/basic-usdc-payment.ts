/**
 * Example: Generate a USDC payment link (most common merchant use case).
 *
 * Run:  npx ts-node examples/basic-usdc-payment.ts
 */
import { StellarPayLink } from '../src';

const uri = StellarPayLink.generatePaymentUri({
  destination: 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP',
  amount: '50.00',
  assetCode: 'USDC',
  assetIssuer: 'GBBD47IF6LWK7P7MDEVSCWTTCJM42UWARQ3RLUFQZRQCLRKLBWBHYFGA',
  memo: 'Order #1234',
});

console.log('Payment URI:');
console.log(uri);
