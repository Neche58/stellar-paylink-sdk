# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/).

---

## [1.1.0] - 2026-07-15

### Added
- Extended memo type support: `MEMO_ID`, `MEMO_HASH`, `MEMO_RETURN` via `MEMO_TYPES` constant
- `memoType` field on `PaymentUriOptions` — defaults to `MEMO_TEXT` when omitted
- `MemoType` TypeScript union type exported from `constants`
- `signature` field on `PaymentUriOptions` for SEP-0007 URI signing
- `verifyOriginDomain(domain)` — fetches `stellar.toml` and validates `URI_REQUEST_SIGNING_KEY`
- `OriginVerificationResult` type exported from `types`
- `origin-verifier.ts` module with full JSDoc and network error handling
- Byte-length validation for `MEMO_TEXT` (max 28 bytes, spec-compliant)
- `memoType` without `memo` now produces a typed validation error
- New examples: `advanced-memo-types.ts`, `verify-origin-domain.ts`
- `origin-verifier.test.ts` with mocked `fetch` covering all code paths

### Fixed
- `parseUri` now restores `memoType` correctly from the URI query string
- `memoType` is filtered to known values only when parsing

---

## [1.0.0] - 2026-07-14

### Added
- `StellarPayLink.generatePaymentUri()` — generates SEP-0007 compliant `web+stellar:pay` URIs
- `StellarPayLink.generateQrCode()` — async QR code generation (PNG data URL, SVG, terminal ASCII)
- `StellarPayLink.parseUri()` — parse existing URIs back into structured options
- `validatePaymentOptions()` — standalone validator with field-level error details
- Full TypeScript support with strict mode and bundled type declarations
- CJS + ESM dual build output via Rollup
- `ValidationError`, `QrCodeGenerationError`, `UriParseError`, `StellarPayLinkError` typed error classes
- Support for optional fields: `memo`, `callback`, `msg`, `originDomain`, `networkPassphrase`
- `NETWORK_PASSPHRASES` constant for mainnet and testnet
- Jest test suite with ≥90% coverage requirement
- GitHub Actions CI/CD with Node 18/20/22 matrix and npm provenance publish
- README, CONTRIBUTING, SECURITY, CHANGELOG docs
- Bug report, feature request, and PR templates
