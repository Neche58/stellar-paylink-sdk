# @stellar/paylink-sdk — Project Plan

## What It Is

A TypeScript SDK that lets merchants and dApp developers generate SEP-0007 compliant `web+stellar:pay` URIs and QR codes — making it dead simple to accept Stellar-based payments (USDC, XLM, any Stellar asset) from a Web2 context.

---

## Problem It Solves

Web2 businesses wanting to accept Stellar payments have no standard way to generate payment links. SEP-0007 defines the spec but leaves implementation to each developer. This SDK abstracts that entirely — one function call, one valid URI, one scannable QR code.

---

## Core Features

| Feature | Details |
|---|---|
| URI generation | Full SEP-0007 `web+stellar:pay` compliance |
| QR code output | PNG data URL, SVG, terminal ASCII |
| URI parsing | Round-trip any URI back to structured options |
| Input validation | Field-level typed errors before any output |
| Network support | Mainnet + Testnet via `NETWORK_PASSPHRASES` |
| Error handling | Typed error classes (`ValidationError`, `UriParseError`, `QrCodeGenerationError`) |

---

## Tech Stack

- **Language:** TypeScript 5.5 (strict mode)
- **Build:** Rollup → CJS + ESM dual output
- **Tests:** Jest + ts-jest, ≥90% coverage required
- **Lint/Format:** ESLint + Prettier
- **Docs:** TypeDoc
- **CI/CD:** GitHub Actions (Node 18/20/22 matrix, auto-publish on release)

---

## Project Structure

```
src/
  constants.ts       SEP-0007 scheme, regex, limits, network passphrases
  types.ts           All TypeScript interfaces
  errors.ts          Typed error hierarchy
  validator.ts       Stateless input validation
  StellarPayLink.ts  Main SDK class
  index.ts           Public API barrel export
  __tests__/         Jest unit tests
examples/            Runnable usage examples
.github/workflows/   CI + publish pipelines
```

---

## Milestones

**v1.0.0 — Done**
- Core URI generation and QR output
- Full validation with typed errors
- URI parser
- Dual CJS/ESM build
- Jest test suite
- GitHub Actions CI/CD
- README, CONTRIBUTING, SECURITY docs

**v1.1.0 — Next**
- URI signing support (SEP-0007 `signature` field)
- `stellar.toml` origin domain verification helper
- Browser bundle (UMD) via Rollup

**v2.0.0 — Future**
- Hash-based memo types (`MEMO_HASH`, `MEMO_RETURN`)
- React hooks package (`@stellar/paylink-react`)
- Ecosystem grant application to Stellar Development Foundation

---

## Distribution

- Published to npm as `@stellar/paylink-sdk`
- Auto-published with npm provenance on GitHub Release
- Tree-shakeable (`sideEffects: false`)
- Peer dep: `qrcode >=1.5.0`
- Requires Node >=16

---

## Target Audience

- Merchants adding a "Pay with Stellar" button
- dApp developers building Stellar payment flows
- Web2 SaaS platforms integrating USDC payouts
