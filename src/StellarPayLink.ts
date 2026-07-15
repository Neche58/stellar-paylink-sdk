import QRCode from 'qrcode';
import type { PaymentUriOptions, QrCodeOptions, QrCodeResult } from './types';
import {
  SEP007_SCHEME,
  NATIVE_ASSET_CODE,
  MEMO_TYPES,
  NETWORK_PASSPHRASES,
} from './constants';
import { ValidationError, QrCodeGenerationError, UriParseError } from './errors';
import { validatePaymentOptions } from './validator';

export { NETWORK_PASSPHRASES, MEMO_TYPES };

/**
 * Stellar PayLink SDK
 *
 * Generates SEP-0007 compliant `web+stellar:pay` URIs and optionally
 * encodes them as QR codes for use in merchant checkouts or dApp flows.
 *
 * @example
 * ```ts
 * import { StellarPayLink, NETWORK_PASSPHRASES, MEMO_TYPES } from '@stellar/paylink-sdk';
 *
 * // USDC payment with text memo
 * const uri = StellarPayLink.generatePaymentUri({
 *   destination: 'GAXXXXXX...',
 *   amount: '50.00',
 *   assetCode: 'USDC',
 *   assetIssuer: 'GBBD47IF6LWK7P7MDEVSCWTTCJM42UWA...',
 *   memo: 'Order #1234',
 * });
 *
 * // Testnet XLM payment with numeric memo ID
 * const testUri = StellarPayLink.generatePaymentUri({
 *   destination: 'GAXXXXXX...',
 *   amount: '5.00',
 *   assetCode: 'XLM',
 *   memo: '987654321',
 *   memoType: MEMO_TYPES.ID,
 *   networkPassphrase: NETWORK_PASSPHRASES.TESTNET,
 * });
 * ```
 */
export class StellarPayLink {
  /**
   * Generates a SEP-0007 `web+stellar:pay` URI from the given options.
   *
   * Validates all parameters before building the URI. Throws a `ValidationError`
   * if any required field is missing or malformed.
   *
   * @param options - Payment URI options.
   * @returns A formatted SEP-0007 URI string.
   * @throws {ValidationError} If options fail validation.
   *
   * @example
   * ```ts
   * // MEMO_HASH example (32-byte hex)
   * const uri = StellarPayLink.generatePaymentUri({
   *   destination: 'GAXXXXXX...',
   *   amount: '10.00',
   *   assetCode: 'XLM',
   *   memo: 'a'.repeat(64),
   *   memoType: MEMO_TYPES.HASH,
   * });
   * ```
   */
  static generatePaymentUri(options: PaymentUriOptions): string {
    const validation = validatePaymentOptions(options);
    if (!validation.valid) {
      throw new ValidationError(validation.errors);
    }

    const {
      destination,
      amount,
      assetCode,
      assetIssuer,
      memo,
      memoType,
      callback,
      msg,
      originDomain,
      networkPassphrase,
      signature,
    } = options;

    const params = new URLSearchParams();
    params.set('destination', destination);
    params.set('amount', amount);
    params.set('asset_code', assetCode);

    if (assetIssuer && assetCode.toUpperCase() !== NATIVE_ASSET_CODE) {
      params.set('asset_issuer', assetIssuer);
    }

    if (memo) {
      params.set('memo', memo);
      params.set('memo_type', memoType ?? MEMO_TYPES.TEXT);
    }

    if (callback) {
      params.set('callback', `url:${encodeURIComponent(callback)}`);
    }

    if (msg) {
      params.set('msg', msg);
    }

    if (originDomain) {
      params.set('origin_domain', originDomain);
    }

    if (networkPassphrase) {
      params.set('network_passphrase', networkPassphrase);
    }

    if (signature) {
      params.set('signature', signature);
    }

    // URLSearchParams encodes spaces as '+'; SEP-0007 requires %20
    const queryString = params.toString().replace(/\+/g, '%20');
    return `${SEP007_SCHEME}?${queryString}`;
  }

  /**
   * Generates a QR code encoding a SEP-0007 payment URI.
   *
   * @param options - Payment URI options.
   * @param qrOptions - Optional QR rendering configuration.
   * @returns A promise resolving to a `QrCodeResult`.
   * @throws {ValidationError} If payment options fail validation.
   * @throws {QrCodeGenerationError} If QR code rendering fails.
   *
   * @example
   * ```ts
   * const { data } = await StellarPayLink.generateQrCode(
   *   { destination: 'G...', amount: '5.00', assetCode: 'XLM' },
   *   { format: 'svg', size: 300 }
   * );
   * document.getElementById('qr')!.innerHTML = data;
   * ```
   */
  static async generateQrCode(
    options: PaymentUriOptions,
    qrOptions: QrCodeOptions = {},
  ): Promise<QrCodeResult> {
    const uri = StellarPayLink.generatePaymentUri(options);

    const {
      format = 'dataURL',
      size = 256,
      errorCorrectionLevel = 'M',
      darkColor = '#000000',
      lightColor = '#ffffff',
    } = qrOptions;

    const qrConfig = {
      errorCorrectionLevel,
      width: size,
      color: { dark: darkColor, light: lightColor },
    };

    try {
      let data: string;

      switch (format) {
        case 'svg':
          data = await QRCode.toString(uri, { ...qrConfig, type: 'svg' });
          break;
        case 'terminal':
          data = await QRCode.toString(uri, { type: 'terminal' });
          break;
        case 'dataURL':
        default:
          data = await QRCode.toDataURL(uri, qrConfig);
          break;
      }

      return { uri, data, format };
    } catch (err) {
      throw new QrCodeGenerationError(
        err instanceof Error ? err.message : 'Unknown error during QR encoding.',
        err,
      );
    }
  }

  /**
   * Parses an existing `web+stellar:pay` URI back into its component options.
   *
   * @param uri - A SEP-0007 URI string to parse.
   * @returns A `PaymentUriOptions` object.
   * @throws {UriParseError} If the URI does not start with the expected scheme.
   *
   * @example
   * ```ts
   * const options = StellarPayLink.parseUri('web+stellar:pay?destination=G...&amount=10');
   * console.log(options.destination);
   * ```
   */
  static parseUri(uri: string): PaymentUriOptions {
    const schemePrefix = `${SEP007_SCHEME}?`;
    if (!uri.startsWith(schemePrefix)) {
      throw new UriParseError(
        `URI must start with "${schemePrefix}". Received: "${uri.slice(0, 40)}..."`,
      );
    }

    const queryString = uri.slice(schemePrefix.length);
    const params = new URLSearchParams(queryString);

    const destination = params.get('destination') ?? '';
    const amount = params.get('amount') ?? '';
    const assetCode = params.get('asset_code') ?? '';
    const assetIssuer = params.get('asset_issuer') ?? undefined;
    const memo = params.get('memo') ?? undefined;
    const rawMemoType = params.get('memo_type') ?? undefined;
    const msg = params.get('msg') ?? undefined;
    const originDomain = params.get('origin_domain') ?? undefined;
    const networkPassphrase = params.get('network_passphrase') ?? undefined;
    const signature = params.get('signature') ?? undefined;

    // Validate memoType is a known value before returning
    const knownMemoTypes = Object.values(MEMO_TYPES) as string[];
    const memoType =
      rawMemoType && knownMemoTypes.includes(rawMemoType)
        ? (rawMemoType as PaymentUriOptions['memoType'])
        : undefined;

    const rawCallback = params.get('callback');
    const callback = rawCallback?.startsWith('url:')
      ? decodeURIComponent(rawCallback.slice(4))
      : (rawCallback ?? undefined);

    return {
      destination,
      amount,
      assetCode,
      assetIssuer,
      memo,
      memoType,
      callback,
      msg,
      originDomain,
      networkPassphrase,
      signature,
    };
  }
}
