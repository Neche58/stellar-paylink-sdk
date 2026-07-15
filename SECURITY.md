# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 1.x     | ✅        |

---

## Reporting a Vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

Report them privately via GitHub's [Security Advisories](https://github.com/your-org/stellar-paylink-sdk/security/advisories/new) feature, or email **security@your-org.com**.

Include:
- A description of the vulnerability
- Steps to reproduce
- Potential impact
- Any suggested fix (optional)

You will receive an acknowledgement within **48 hours** and a resolution timeline within **7 days**.

---

## Scope

This SDK generates URI strings and QR codes client-side. It does not:
- Sign transactions
- Hold or transmit private keys
- Make network requests

Security issues relevant to this SDK include:
- URI injection / parameter manipulation
- Malformed URIs that could mislead wallet UIs
- Prototype pollution in input handling
- Supply-chain issues in dependencies

---

## Disclosure Policy

We follow a **90-day coordinated disclosure** timeline. We will credit researchers in the release notes unless they prefer to remain anonymous.
