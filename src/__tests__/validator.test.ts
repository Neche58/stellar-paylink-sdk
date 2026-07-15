import { validatePaymentOptions } from '../validator';
import { MEMO_TYPES } from '../constants';
import type { PaymentUriOptions } from '../types';

const VALID_DESTINATION = 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP';
const VALID_ISSUER = 'GBBD47IF6LWK7P7MDEVSCWTTCJM42UWARQ3RLUFQZRQCLRKLBWBHYFGA';

const baseOptions: PaymentUriOptions = {
  destination: VALID_DESTINATION,
  amount: '50.00',
  assetCode: 'USDC',
  assetIssuer: VALID_ISSUER,
};

describe('validatePaymentOptions', () => {
  describe('destination', () => {
    it('passes with a valid Stellar public key', () => {
      const result = validatePaymentOptions(baseOptions);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('fails when destination is missing', () => {
      const result = validatePaymentOptions({ ...baseOptions, destination: '' });
      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({ field: 'destination' }));
    });

    it('fails when destination is not a valid Stellar key', () => {
      const result = validatePaymentOptions({ ...baseOptions, destination: 'BADKEY' });
      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({ field: 'destination' }));
    });
  });

  describe('amount', () => {
    it('passes with integer amounts', () => {
      expect(validatePaymentOptions({ ...baseOptions, amount: '100' }).valid).toBe(true);
    });

    it('passes with decimal amounts up to 7 places', () => {
      expect(validatePaymentOptions({ ...baseOptions, amount: '1.1234567' }).valid).toBe(true);
    });

    it('fails when amount is missing', () => {
      expect(validatePaymentOptions({ ...baseOptions, amount: '' }).valid).toBe(false);
    });

    it('fails when amount is zero', () => {
      expect(validatePaymentOptions({ ...baseOptions, amount: '0' }).valid).toBe(false);
    });

    it('fails when amount is negative', () => {
      expect(validatePaymentOptions({ ...baseOptions, amount: '-10' }).valid).toBe(false);
    });

    it('fails when amount has more than 7 decimal places', () => {
      expect(validatePaymentOptions({ ...baseOptions, amount: '1.12345678' }).valid).toBe(false);
    });
  });

  describe('assetCode', () => {
    it('passes for XLM without an issuer', () => {
      const result = validatePaymentOptions({
        destination: VALID_DESTINATION,
        amount: '10',
        assetCode: 'XLM',
      });
      expect(result.valid).toBe(true);
    });

    it('fails for non-XLM without an issuer', () => {
      const result = validatePaymentOptions({
        destination: VALID_DESTINATION,
        amount: '10',
        assetCode: 'USDC',
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({ field: 'assetIssuer' }));
    });

    it('fails when assetCode is empty', () => {
      expect(validatePaymentOptions({ ...baseOptions, assetCode: '' }).valid).toBe(false);
    });

    it('fails when assetCode exceeds 12 characters', () => {
      expect(validatePaymentOptions({ ...baseOptions, assetCode: 'TOOLONGASSET1' }).valid).toBe(false);
    });
  });

  describe('memo — MEMO_TEXT (default)', () => {
    it('passes with a valid short text memo', () => {
      expect(validatePaymentOptions({ ...baseOptions, memo: 'Order #42' }).valid).toBe(true);
    });

    it('passes with an explicit MEMO_TEXT type', () => {
      expect(
        validatePaymentOptions({ ...baseOptions, memo: 'Hello', memoType: MEMO_TYPES.TEXT }).valid,
      ).toBe(true);
    });

    it('fails with an empty memo string', () => {
      expect(validatePaymentOptions({ ...baseOptions, memo: '' }).valid).toBe(false);
    });

    it('fails when MEMO_TEXT exceeds 28 bytes', () => {
      // 29 ASCII characters = 29 bytes
      const result = validatePaymentOptions({ ...baseOptions, memo: 'A'.repeat(29) });
      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({ field: 'memo' }));
    });

    it('passes when MEMO_TEXT is exactly 28 bytes', () => {
      expect(validatePaymentOptions({ ...baseOptions, memo: 'A'.repeat(28) }).valid).toBe(true);
    });
  });

  describe('memo — MEMO_ID', () => {
    it('passes with a valid integer string', () => {
      expect(
        validatePaymentOptions({ ...baseOptions, memo: '987654321', memoType: MEMO_TYPES.ID }).valid,
      ).toBe(true);
    });

    it('fails with a non-integer string', () => {
      const result = validatePaymentOptions({
        ...baseOptions,
        memo: 'not-a-number',
        memoType: MEMO_TYPES.ID,
      });
      expect(result.valid).toBe(false);
    });
  });

  describe('memo — MEMO_HASH', () => {
    const validHash = 'a'.repeat(64);

    it('passes with a valid 64-char hex string', () => {
      expect(
        validatePaymentOptions({ ...baseOptions, memo: validHash, memoType: MEMO_TYPES.HASH }).valid,
      ).toBe(true);
    });

    it('fails when hash is not 64 hex chars', () => {
      expect(
        validatePaymentOptions({ ...baseOptions, memo: 'abc123', memoType: MEMO_TYPES.HASH }).valid,
      ).toBe(false);
    });
  });

  describe('memo — MEMO_RETURN', () => {
    const validHash = 'f'.repeat(64);

    it('passes with a valid 64-char hex string', () => {
      expect(
        validatePaymentOptions({ ...baseOptions, memo: validHash, memoType: MEMO_TYPES.RETURN }).valid,
      ).toBe(true);
    });
  });

  describe('memoType without memo', () => {
    it('fails when memoType is set but memo is absent', () => {
      const result = validatePaymentOptions({ ...baseOptions, memoType: MEMO_TYPES.ID });
      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({ field: 'memoType' }));
    });
  });

  describe('callback', () => {
    it('passes with a valid absolute URL', () => {
      expect(
        validatePaymentOptions({ ...baseOptions, callback: 'https://merchant.example.com/callback' }).valid,
      ).toBe(true);
    });

    it('fails with a relative URL', () => {
      expect(validatePaymentOptions({ ...baseOptions, callback: '/callback' }).valid).toBe(false);
    });
  });

  describe('msg', () => {
    it('passes with a msg under 300 characters', () => {
      expect(validatePaymentOptions({ ...baseOptions, msg: 'Pay for your order' }).valid).toBe(true);
    });

    it('fails when msg exceeds 300 characters', () => {
      const result = validatePaymentOptions({ ...baseOptions, msg: 'A'.repeat(301) });
      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({ field: 'msg' }));
    });
  });
});
