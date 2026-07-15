/**
 * Example: Using extended memo types — MEMO_ID, MEMO_HASH, MEMO_RETURN.
 *
 * Run:  npx ts-node examples/advanced-memo-types.ts
 */
import { StellarPayLink, MEMO_TYPES, NETWORK_PASSPHRASES } from '../src';

const DESTINATION = 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP';

// MEMO_ID — numeric account/order identifier
const idUri = StellarPayLink.generatePaymentUri({
  destination: DESTINATION,
  amount: '25.00',
  assetCode: 'XLM',
  memo: '987654321',
  memoType: MEMO_TYPES.ID,
  networkPassphrase: NETWORK_PASSPHRASES.TESTNET,
});
console.log('MEMO_ID URI:\n', idUri, '\n');

// MEMO_HASH — arbitrary 32-byte hash (pass as 64-char hex)
const hashUri = StellarPayLink.generatePaymentUri({
  destination: DESTINATION,
  amount: '10.00',
  assetCode: 'XLM',
  memo: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  memoType: MEMO_TYPES.HASH,
});
console.log('MEMO_HASH URI:\n', hashUri, '\n');

// MEMO_RETURN — 32-byte hash used for refunds
const returnUri = StellarPayLink.generatePaymentUri({
  destination: DESTINATION,
  amount: '5.00',
  assetCode: 'XLM',
  memo: 'f1e2d3c4b5a6f1e2d3c4b5a6f1e2d3c4b5a6f1e2d3c4b5a6f1e2d3c4b5a6f1e2',
  memoType: MEMO_TYPES.RETURN,
});
console.log('MEMO_RETURN URI:\n', returnUri);
