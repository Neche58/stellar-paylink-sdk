# @stellar/paylink-sdk

[![CI](https://github.com/your-org/stellar-paylink-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/stellar-paylink-sdk/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@stellar/paylink-sdk.svg)](https://www.npmjs.com/package/@stellar/paylink-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![codecov](https://codecov.io/gh/your-org/stellar-paylink-sdk/branch/main/graph/badge.svg)](https://codecov.io/gh/your-org/stellar-paylink-sdk)

A lightweight, zero-dependency TypeScript SDK for generating [SEP-0007](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0007.md) compliant `web+stellar:pay` URIs and QR codes.

Built for merchants and dApp developers who want to accept Stellar-based payments (USDC, XLM, and any Stellar asset) with minimal setup.

---

## Features

- ✅ Generate valid SEP-0007 `web+stellar:pay` URIs
- ✅ Full input validation with typed, field-level error details
- ✅ QR code generation in PNG (data URL), SVG, and terminal ASCII formats
- ✅ Parse existing URIs back into structured options
- ✅ Supports USDC, XLM, and any Stellar-issued asset
- ✅ All SEP-0007 memo types: `MEMO_TEXT`, `MEMO_ID`, `MEMO_HASH`, `MEMO_RETURN`
- ✅ Optional `callback`, `msg`, `origin_domain`, `network_passphrase`, `signature` fields
- ✅ `verifyOriginDomain()` — fetch and validate a domain's `stellar.toml` signing key
- ✅ Fully typed — ships with TypeScript declarations
- ✅ Works in Node.js and browser (ESM + CJS builds)

---

## Installation

```bash
npm install @stellar/paylink-sdk qrcode
```

> `qrcode` is a peer dependency — install it alongside the SDK.

---

## Quick Start

### Generate a USDC Payment URI

```ts
import { StellarPayLink } from '@stellar/paylink-sdk';

const uri = StellarPayLink.generatePaymentUri({
  destination: 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP',
  amount: '50.00',
  assetCode: 'USDC',
  assetIssuer: 'GBBD47IF6LWK7P7MDEVSCWTTCJM42UWARQ3RLUFQZRQCLRKLBWBHYFGA',
  memo: 'Order #1234',
});

console.log(uri);
// => web+stellar:pay?destination=GABJ...&amount=50.00&asset_code=USDC&asset_issuer=GBBD...&memo=Order%20%231234&memo_type=MEMO_TEXT
```

### Testnet Payment URI

```ts
import { StellarPayLink, NETWORK_PASSPHRASES } from '@stellar/paylink-sdk';

const uri = StellarPayLink.generatePaymentUri({
  destination: 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP',
  amount: '10.00',
  assetCode: 'XLM',
  networkPassphrase: NETWORK_PASSPHRASES.TESTNET,
});
```

### Generate a QR Code

```ts
// PNG data URL — embed in an <img> tag
const { data } = await StellarPayLink.generateQrCode(
  { destination: 'G...', amount: '10.00', assetCode: 'XLM' },
  { format: 'dataURL', size: 300 },
);
document.querySelector('img').src = data;

// SVG — embed inline in HTML
const { data: svg } = await StellarPayLink.generateQrCode(options, { format: 'svg' });

// Terminal ASCII — for CLI tools
const { data: ascii } = await StellarPayLink.generateQrCode(options, { format: 'terminal' });
console.log(ascii);
```

### Parse a URI

```ts
const parsed = StellarPayLink.parseUri('web+stellar:pay?destination=G...&amount=10.00&...');
console.log(parsed.destination); // G...
console.log(parsed.amount);      // "10.00"
```

---

## API Reference

### `StellarPayLink.generatePaymentUri(options)`

Builds and returns a SEP-0007 URI string. Throws a `ValidationError` if any options are invalid.

| Option         | Type     | Required                    | Description                                         |
|----------------|----------|-----------------------------|-----------------------------------------------------|
| `destination`  | `string` | ✅                           | Receiver's Stellar public key (`G...`, 56 chars)   |
| `amount`       | `string` | ✅                           | Decimal amount (e.g. `"50.00"`, up to 7 d.p.)      |
| `assetCode`    | `string` | ✅                           | Asset code (e.g. `"USDC"`, `"XLM"`, 1–12 chars)   |
| `assetIssuer`  | `string` | ✅ for non-XLM assets        | Issuer's Stellar public key                        |
| `memo`         | `string` | ❌                           | Memo value (format depends on `memoType`)          |
| `memoType`     | `MemoType` | ❌                         | `MEMO_TEXT` (default), `MEMO_ID`, `MEMO_HASH`, `MEMO_RETURN` |
| `callback`     | `string` | ❌                           | Absolute URL to receive the signed XDR via POST    |
| `msg`          | `string` | ❌                           | Message shown to the user in the wallet (≤ 300 ch) |
| `originDomain` | `string` | ❌                           | Domain hosting a `stellar.toml` for verification  |
| `networkPassphrase` | `string` | ❌                           | Network passphrase (`NETWORK_PASSPHRASES.MAINNET` / `TESTNET`) |

---

### `NETWORK_PASSPHRASES`

A convenience constant with both well-known network passphrases:

```ts
import { NETWORK_PASSPHRASES } from '@stellar/paylink-sdk';

NETWORK_PASSPHRASES.MAINNET // 'Public Global Stellar Network ; September 2015'
NETWORK_PASSPHRASES.TESTNET // 'Test SDF Network ; September 2015'
```

### `StellarPayLink.generateQrCode(options, qrOptions?)`

Async. Generates a QR code for the payment URI.

**`qrOptions`:**

| Option                | Type                          | Default      | Description                        |
|-----------------------|-------------------------------|--------------|------------------------------------|
| `format`              | `"dataURL" \| "svg" \| "terminal"` | `"dataURL"` | Output format                |
| `size`                | `number`                      | `256`        | Width in pixels (image formats)    |
| `errorCorrectionLevel`| `"L" \| "M" \| "Q" \| "H"`   | `"M"`        | QR error correction level         |
| `darkColor`           | `string`                      | `"#000000"`  | Foreground color (hex)            |
| `lightColor`          | `string`                      | `"#ffffff"`  | Background color (hex)            |

**Returns:** `Promise<QrCodeResult>` — `{ uri, data, format }`

---

### `StellarPayLink.parseUri(uri)`

Parses a `web+stellar:pay?...` URI back into a `PaymentUriOptions` object. Throws if the scheme is invalid.

---

### `verifyOriginDomain(domain)`

Async. Fetches `https://<domain>/.well-known/stellar.toml` and checks for a valid `URI_REQUEST_SIGNING_KEY`. Use this before trusting any payment link that includes `origin_domain`.

```ts
import { verifyOriginDomain } from '@stellar/paylink-sdk';

const result = await verifyOriginDomain('shop.example.com');
if (result.valid) {
  console.log('Signing key:', result.signingKey);
} else {
  console.warn('Verification failed:', result.message);
}
```

**Returns:** `Promise<OriginVerificationResult>` — `{ valid, signingKey?, message }`

---

### `validatePaymentOptions(options)`

Standalone validator. Returns `{ valid: boolean, errors: ValidationError[] }` without throwing — useful for form validation before submission.

```ts
import { validatePaymentOptions } from '@stellar/paylink-sdk';

const result = validatePaymentOptions({ destination: 'BADKEY', amount: '10', assetCode: 'XLM' });
if (!result.valid) {
  result.errors.forEach(e => console.error(`[${e.field}] ${e.message}`));
}
```

---

## Error Handling

The SDK throws typed errors so you can handle them precisely:

```ts
import { StellarPayLink, ValidationError, QrCodeGenerationError } from '@stellar/paylink-sdk';

try {
  const uri = StellarPayLink.generatePaymentUri({ ... });
} catch (err) {
  if (err instanceof ValidationError) {
    // err.fieldErrors: Array<{ field: string; message: string }>
    console.error('Validation failed:', err.fieldErrors);
  }
}

try {
  const qr = await StellarPayLink.generateQrCode({ ... });
} catch (err) {
  if (err instanceof QrCodeGenerationError) {
    console.error('QR generation error:', err.message);
  }
}
```

---

## Development

```bash
# Install dependencies
npm install

# Type check
npm run typecheck

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Build for distribution
npm run build

# Lint
npm run lint
```

---

## SEP-0007 Compliance

This SDK implements the `pay` operation of the [SEP-0007 URI scheme](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0007.md). All generated URIs conform to the scheme and are compatible with Stellar wallets that implement SEP-0007 (e.g. Lobstr, Solar, LOBSTR).

---

## License

MIT — see [LICENSE](./LICENSE).
