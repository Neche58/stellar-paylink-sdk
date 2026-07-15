/** SEP-0007 URI scheme prefix. */
export const SEP007_SCHEME = 'web+stellar:pay';

/** Native Stellar asset code. */
export const NATIVE_ASSET_CODE = 'XLM';

/** Stellar public key length. */
export const STELLAR_PUBLIC_KEY_LENGTH = 56;

/**
 * Regex for a valid Stellar public key.
 * Starts with G, followed by 55 Base32 characters (A-Z and 2-7).
 */
export const STELLAR_KEY_REGEX = /^G[A-Z2-7]{55}$/;

/** Maximum length for the `msg` parameter per SEP-0007. */
export const MAX_MSG_LENGTH = 300;

/**
 * All supported SEP-0007 memo types.
 * - MEMO_TEXT  : UTF-8 string, max 28 bytes
 * - MEMO_ID    : 64-bit unsigned integer as a string
 * - MEMO_HASH  : 32-byte hash, hex-encoded (64 hex chars)
 * - MEMO_RETURN: 32-byte hash for refunds, hex-encoded (64 hex chars)
 */
export const MEMO_TYPES = {
  TEXT: 'MEMO_TEXT',
  ID: 'MEMO_ID',
  HASH: 'MEMO_HASH',
  RETURN: 'MEMO_RETURN',
} as const;

export type MemoType = (typeof MEMO_TYPES)[keyof typeof MEMO_TYPES];

/** Regex for a valid positive decimal amount (up to 7 decimal places). */
export const AMOUNT_REGEX = /^\d+(\.\d{1,7})?$/;

/** Regex for a valid 64-bit unsigned integer string (MEMO_ID). */
export const MEMO_ID_REGEX = /^\d{1,20}$/;

/** Regex for a 32-byte hex-encoded value (MEMO_HASH / MEMO_RETURN). */
export const MEMO_HASH_REGEX = /^[0-9a-fA-F]{64}$/;

/** Max byte length for MEMO_TEXT per SEP-0007. */
export const MAX_MEMO_TEXT_BYTES = 28;

/** Well-known Stellar network passphrases. */
export const NETWORK_PASSPHRASES = {
  MAINNET: 'Public Global Stellar Network ; September 2015',
  TESTNET: 'Test SDF Network ; September 2015',
} as const;
