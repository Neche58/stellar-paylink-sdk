import type { MemoType } from './constants';

/**
 * Options for generating a SEP-0007 payment URI.
 *
 * @see https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0007.md
 */
export interface PaymentUriOptions {
  /** The Stellar public key (G...) of the payment receiver. */
  destination: string;

  /** The amount to transfer, as a decimal string (e.g. "50.00"). */
  amount: string;

  /** The asset code. Use "XLM" for the native asset. */
  assetCode: string;

  /**
   * The public key of the asset issuer.
   * Required for all non-XLM assets (e.g. USDC).
   */
  assetIssuer?: string;

  /**
   * Optional memo value. Format depends on `memoType`:
   * - `MEMO_TEXT`  : UTF-8 string (max 28 bytes)
   * - `MEMO_ID`    : unsigned 64-bit integer as a string (e.g. "123456")
   * - `MEMO_HASH`  : 32-byte value as a 64-character hex string
   * - `MEMO_RETURN`: 32-byte hash as a 64-character hex string
   *
   * Defaults to `MEMO_TEXT` when `memoType` is omitted.
   */
  memo?: string;

  /**
   * The type of memo. Defaults to `MEMO_TEXT` when `memo` is provided.
   * Use `MEMO_TYPES` constants for type-safe values.
   */
  memoType?: MemoType;

  /**
   * Optional callback URL. The wallet will POST the signed XDR to this URL.
   * Must be an absolute URL.
   */
  callback?: string;

  /**
   * Optional message shown to the user in the wallet UI.
   * Max 300 characters.
   */
  msg?: string;

  /**
   * Origin domain for verifying the request via SEP-0001 stellar.toml.
   * Should match the domain hosting a stellar.toml that declares `URI_REQUEST_SIGNING_KEY`.
   */
  originDomain?: string;

  /**
   * The network passphrase this payment is intended for.
   * Use `NETWORK_PASSPHRASES.MAINNET` or `NETWORK_PASSPHRASES.TESTNET`.
   * When omitted, wallets default to mainnet.
   */
  networkPassphrase?: string;

  /**
   * A base64url-encoded Ed25519 signature over the URI, produced by the
   * `URI_REQUEST_SIGNING_KEY` declared in the origin domain's stellar.toml.
   * Generated automatically by `StellarPayLink.signUri()`.
   */
  signature?: string;
}

/**
 * Options for generating a QR code from a URI.
 */
export interface QrCodeOptions {
  /** QR code output format. Defaults to "dataURL". */
  format?: 'dataURL' | 'svg' | 'terminal';

  /** Size in pixels for image-based formats. Defaults to 256. */
  size?: number;

  /** Error correction level. Defaults to "M". */
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';

  /** Foreground color (hex). Defaults to "#000000". */
  darkColor?: string;

  /** Background color (hex). Defaults to "#ffffff". */
  lightColor?: string;
}

/** Result of a QR code generation call. */
export interface QrCodeResult {
  /** The original URI encoded in the QR code. */
  uri: string;

  /** The QR output — a data URL string, SVG markup, or terminal ASCII. */
  data: string;

  /** The format used to generate this result. */
  format: NonNullable<QrCodeOptions['format']>;
}

/** Validation error details for a single field. */
export interface FieldError {
  field: string;
  message: string;
}

/** Result returned by the URI validator. */
export interface ValidationResult {
  valid: boolean;
  errors: FieldError[];
}

/**
 * Result of a `stellar.toml` origin domain verification.
 */
export interface OriginVerificationResult {
  /** Whether the domain has a valid `URI_REQUEST_SIGNING_KEY` in its stellar.toml. */
  valid: boolean;

  /** The signing public key found in stellar.toml, if present. */
  signingKey?: string;

  /** Human-readable status message. */
  message: string;
}
