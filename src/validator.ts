import type { PaymentUriOptions, ValidationResult, FieldError } from './types';
import {
  STELLAR_KEY_REGEX,
  NATIVE_ASSET_CODE,
  AMOUNT_REGEX,
  MAX_MSG_LENGTH,
  MEMO_TYPES,
  MEMO_ID_REGEX,
  MEMO_HASH_REGEX,
  MAX_MEMO_TEXT_BYTES,
} from './constants';

/**
 * Returns the byte length of a UTF-8 string without requiring Buffer or TextEncoder.
 * Works in both Node.js and browsers.
 */
function utf8ByteLength(str: string): number {
  let len = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code < 0x80) len += 1;
    else if (code < 0x800) len += 2;
    else if (code < 0xd800 || code >= 0xe000) len += 3;
    else {
      // surrogate pair
      i++;
      len += 4;
    }
  }
  return len;
}

/**
 * Validates all fields in a `PaymentUriOptions` object against SEP-0007 rules.
 *
 * @param options - The options object to validate.
 * @returns A `ValidationResult` with a `valid` flag and an array of field errors.
 */
export function validatePaymentOptions(options: PaymentUriOptions): ValidationResult {
  const errors: FieldError[] = [];

  // --- destination ---
  if (!options.destination) {
    errors.push({ field: 'destination', message: 'Destination is required.' });
  } else if (!STELLAR_KEY_REGEX.test(options.destination)) {
    errors.push({
      field: 'destination',
      message:
        'Destination must be a valid Stellar public key (starts with G, 56 Base32 characters).',
    });
  }

  // --- amount ---
  if (!options.amount) {
    errors.push({ field: 'amount', message: 'Amount is required.' });
  } else if (!AMOUNT_REGEX.test(options.amount)) {
    errors.push({
      field: 'amount',
      message: 'Amount must be a positive decimal number with up to 7 decimal places (e.g. "50.00").',
    });
  } else if (parseFloat(options.amount) <= 0) {
    errors.push({ field: 'amount', message: 'Amount must be greater than zero.' });
  }

  // --- assetCode ---
  if (!options.assetCode) {
    errors.push({ field: 'assetCode', message: 'Asset code is required.' });
  } else if (!/^[A-Za-z0-9]{1,12}$/.test(options.assetCode)) {
    errors.push({
      field: 'assetCode',
      message: 'Asset code must be 1–12 alphanumeric characters.',
    });
  }

  // --- assetIssuer ---
  const isNative = options.assetCode?.toUpperCase() === NATIVE_ASSET_CODE;
  if (!isNative) {
    if (!options.assetIssuer) {
      errors.push({
        field: 'assetIssuer',
        message: `Asset issuer is required for non-native assets (assetCode: "${options.assetCode}").`,
      });
    } else if (!STELLAR_KEY_REGEX.test(options.assetIssuer)) {
      errors.push({
        field: 'assetIssuer',
        message: 'Asset issuer must be a valid Stellar public key (starts with G, 56 Base32 characters).',
      });
    }
  }

  // --- memo + memoType ---
  if (options.memo !== undefined) {
    if (typeof options.memo !== 'string' || options.memo.length === 0) {
      errors.push({ field: 'memo', message: 'Memo, if provided, must be a non-empty string.' });
    } else {
      const memoType = options.memoType ?? MEMO_TYPES.TEXT;

      if (!Object.values(MEMO_TYPES).includes(memoType)) {
        errors.push({
          field: 'memoType',
          message: `Invalid memo type "${memoType}". Must be one of: ${Object.values(MEMO_TYPES).join(', ')}.`,
        });
      } else if (memoType === MEMO_TYPES.TEXT) {
        const byteLen = utf8ByteLength(options.memo);
        if (byteLen > MAX_MEMO_TEXT_BYTES) {
          errors.push({
            field: 'memo',
            message: `MEMO_TEXT must not exceed ${MAX_MEMO_TEXT_BYTES} bytes (got ${byteLen}).`,
          });
        }
      } else if (memoType === MEMO_TYPES.ID) {
        if (!MEMO_ID_REGEX.test(options.memo)) {
          errors.push({
            field: 'memo',
            message: 'MEMO_ID must be a non-negative integer string (e.g. "123456").',
          });
        }
      } else if (memoType === MEMO_TYPES.HASH || memoType === MEMO_TYPES.RETURN) {
        if (!MEMO_HASH_REGEX.test(options.memo)) {
          errors.push({
            field: 'memo',
            message: `${memoType} must be a 64-character hex string representing 32 bytes.`,
          });
        }
      }
    }
  }

  // Memotype without memo is a configuration error
  if (options.memoType !== undefined && options.memo === undefined) {
    errors.push({
      field: 'memoType',
      message: 'memoType was provided but memo is missing.',
    });
  }

  // --- callback ---
  if (options.callback !== undefined) {
    try {
      new URL(options.callback);
    } catch {
      errors.push({ field: 'callback', message: 'Callback must be a valid absolute URL.' });
    }
  }

  // --- msg ---
  if (options.msg !== undefined) {
    if (options.msg.length > MAX_MSG_LENGTH) {
      errors.push({
        field: 'msg',
        message: `Msg must not exceed ${MAX_MSG_LENGTH} characters (got ${options.msg.length}).`,
      });
    }
  }

  // --- originDomain ---
  if (options.originDomain !== undefined) {
    if (typeof options.originDomain !== 'string' || options.originDomain.trim().length === 0) {
      errors.push({
        field: 'originDomain',
        message: 'Origin domain, if provided, must be a non-empty string.',
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
