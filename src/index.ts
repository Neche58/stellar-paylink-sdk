/**
 * @stellar/paylink-sdk
 *
 * A lightweight TypeScript SDK for generating SEP-0007 compliant
 * Stellar payment URIs and QR codes.
 *
 * @packageDocumentation
 */

export { StellarPayLink, NETWORK_PASSPHRASES, MEMO_TYPES } from './StellarPayLink';
export { validatePaymentOptions } from './validator';
export { verifyOriginDomain } from './origin-verifier';
export {
  StellarPayLinkError,
  ValidationError,
  QrCodeGenerationError,
  UriParseError,
} from './errors';
export type {
  PaymentUriOptions,
  QrCodeOptions,
  QrCodeResult,
  ValidationResult,
  FieldError,
  OriginVerificationResult,
} from './types';
export type { MemoType } from './constants';
