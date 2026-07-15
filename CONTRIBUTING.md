# Contributing to @stellar/paylink-sdk

Thanks for your interest in contributing. This guide covers everything you need to get started.

---

## Prerequisites

- Node.js >= 16
- npm >= 8

---

## Setup

```bash
git clone https://github.com/your-org/stellar-paylink-sdk.git
cd stellar-paylink-sdk
npm install
```

---

## Development Workflow

```bash
# Type check
npm run typecheck

# Run tests (watch mode not available — use your IDE runner instead)
npm test

# Lint + auto-fix
npm run lint:fix

# Format code
npm run format

# Build the package
npm run build
```

---

## Project Structure

```
src/
  constants.ts     — SEP-0007 scheme, regex patterns, limits
  types.ts         — TypeScript interfaces
  errors.ts        — Typed error classes
  validator.ts     — Input validation (no side effects)
  StellarPayLink.ts — Main SDK class
  index.ts         — Public API barrel export
  __tests__/       — Jest unit tests
examples/          — Runnable usage examples
.github/workflows/ — CI/CD pipelines
```

---

## Adding a Feature

1. Fork the repo and create a branch: `git checkout -b feat/my-feature`
2. Write the implementation in `src/`
3. Add tests in `src/__tests__/` — coverage must remain ≥ 90%
4. Update `CHANGELOG.md` under `[Unreleased]`
5. Open a pull request against `main`

---

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add network passphrase support
fix: handle XLM issuer edge case
docs: update README QR code example
test: add edge cases for amount validation
chore: bump typescript to 5.5.4
```

---

## Tests

- All tests live in `src/__tests__/`
- Run `npm run test:coverage` to see coverage report
- Tests must pass on Node 18, 20, and 22

---

## Pull Request Checklist

- [ ] Tests pass (`npm test`)
- [ ] No TypeScript errors (`npm run typecheck`)
- [ ] No lint errors (`npm run lint`)
- [ ] Code is formatted (`npm run format:check`)
- [ ] `CHANGELOG.md` updated
- [ ] PR description explains the change

---

## Code of Conduct

Be respectful. See [Contributor Covenant](https://www.contributor-covenant.org/) for the full code of conduct we follow.
