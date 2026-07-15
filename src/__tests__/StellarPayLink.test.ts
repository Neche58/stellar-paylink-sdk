import { StellarPayLink, NETWORK_PASSPHRASES, MEMO_TYPES } from '../StellarPayLink';
import { ValidationError, UriParseError } from '../errors';

const VALID_DESTINATION = 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP';
const VALID_ISSUER = 'GBBD47IF6LWK7P7MDEVSCWTTCJM42UWARQ3RLUFQZRQCLRKLBWBHYFGA';

describe('StellarPayLink.generatePaymentUri', () => {
  describe('USDC payment', () => {
    it('generates a well-formed URI', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '50.00',
        assetCode: 'USDC',
        assetIssuer: VALID_ISSUER,
      });

      expect(uri).toMatch(/^web\+stellar:pay\?/);
      expect(uri).toContain(`destination=${VALID_DESTINATION}`);
      expect(uri).toContain('amount=50.00');
      expect(uri).toContain('asset_code=USDC');
      expect(uri).toContain(`asset_issuer=${VALID_ISSUER}`);
    });

    it('includes memo and memo_type=MEMO_TEXT by default', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '10.00',
        assetCode: 'USDC',
        assetIssuer: VALID_ISSUER,
        memo: 'Order #1234',
      });
      expect(uri).toContain('memo=Order');
      expect(uri).toContain('memo_type=MEMO_TEXT');
    });
  });

  describe('XLM payment', () => {
    it('generates a URI without asset_issuer', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '5.00',
        assetCode: 'XLM',
      });
      expect(uri).toContain('asset_code=XLM');
      expect(uri).not.toContain('asset_issuer');
    });
  });

  describe('memo types', () => {
    it('sets memo_type=MEMO_ID', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        memo: '123456789',
        memoType: MEMO_TYPES.ID,
      });
      expect(uri).toContain('memo=123456789');
      expect(uri).toContain('memo_type=MEMO_ID');
    });

    it('sets memo_type=MEMO_HASH', () => {
      const hash = 'a'.repeat(64);
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        memo: hash,
        memoType: MEMO_TYPES.HASH,
      });
      expect(uri).toContain('memo_type=MEMO_HASH');
    });

    it('sets memo_type=MEMO_RETURN', () => {
      const hash = 'f'.repeat(64);
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        memo: hash,
        memoType: MEMO_TYPES.RETURN,
      });
      expect(uri).toContain('memo_type=MEMO_RETURN');
    });
  });

  describe('optional fields', () => {
    it('includes callback', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        callback: 'https://example.com/cb',
      });
      expect(uri).toContain('callback=');
    });

    it('includes msg with %20 encoding for spaces', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        msg: 'Pay for coffee',
      });
      expect(uri).toContain('msg=Pay%20for%20coffee');
    });

    it('includes origin_domain', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        originDomain: 'shop.example.com',
      });
      expect(uri).toContain('origin_domain=shop.example.com');
    });

    it('includes network_passphrase for testnet', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        networkPassphrase: NETWORK_PASSPHRASES.TESTNET,
      });
      expect(uri).toContain('network_passphrase=');
      expect(uri).toContain('Test%20SDF');
    });

    it('includes signature when provided', () => {
      const uri = StellarPayLink.generatePaymentUri({
        destination: VALID_DESTINATION,
        amount: '1.00',
        assetCode: 'XLM',
        signature: 'base64urlencodedvalue',
      });
      expect(uri).toContain('signature=base64urlencodedvalue');
    });
  });

  describe('validation errors', () => {
    it('throws ValidationError for an invalid destination', () => {
      expect(() =>
        StellarPayLink.generatePaymentUri({
          destination: 'BADKEY',
          amount: '10',
          assetCode: 'XLM',
        }),
      ).toThrow(ValidationError);
    });

    it('throws ValidationError when asset_issuer is missing for USDC', () => {
      expect(() =>
        StellarPayLink.generatePaymentUri({
          destination: VALID_DESTINATION,
          amount: '10',
          assetCode: 'USDC',
        }),
      ).toThrow(ValidationError);
    });

    it('includes field-level errors in the thrown ValidationError', () => {
      try {
        StellarPayLink.generatePaymentUri({
          destination: 'BADKEY',
          amount: '-5',
          assetCode: 'USDC',
        });
      } catch (err) {
        expect(err).toBeInstanceOf(ValidationError);
        const ve = err as ValidationError;
        expect(ve.fieldErrors.some((e) => e.field === 'destination')).toBe(true);
      }
    });
  });
});

describe('StellarPayLink.parseUri', () => {
  it('round-trips a URI with all fields back to options', () => {
    const options = {
      destination: VALID_DESTINATION,
      amount: '50.00',
      assetCode: 'USDC',
      assetIssuer: VALID_ISSUER,
      memo: 'Invoice-99',
      memoType: MEMO_TYPES.TEXT,
      networkPassphrase: NETWORK_PASSPHRASES.MAINNET,
    };
    const uri = StellarPayLink.generatePaymentUri(options);
    const parsed = StellarPayLink.parseUri(uri);

    expect(parsed.destination).toBe(options.destination);
    expect(parsed.amount).toBe(options.amount);
    expect(parsed.assetCode).toBe(options.assetCode);
    expect(parsed.assetIssuer).toBe(options.assetIssuer);
    expect(parsed.memo).toBe(options.memo);
    expect(parsed.memoType).toBe(options.memoType);
    expect(parsed.networkPassphrase).toBe(options.networkPassphrase);
  });

  it('round-trips MEMO_ID correctly', () => {
    const uri = StellarPayLink.generatePaymentUri({
      destination: VALID_DESTINATION,
      amount: '1.00',
      assetCode: 'XLM',
      memo: '42',
      memoType: MEMO_TYPES.ID,
    });
    const parsed = StellarPayLink.parseUri(uri);
    expect(parsed.memo).toBe('42');
    expect(parsed.memoType).toBe(MEMO_TYPES.ID);
  });

  it('throws UriParseError for an invalid scheme', () => {
    expect(() => StellarPayLink.parseUri('https://not-stellar.com')).toThrow(UriParseError);
  });
});

describe('StellarPayLink.generateQrCode', () => {
  it('returns a PNG data URL by default', async () => {
    const result = await StellarPayLink.generateQrCode({
      destination: VALID_DESTINATION,
      amount: '5.00',
      assetCode: 'XLM',
    });
    expect(result.format).toBe('dataURL');
    expect(result.data).toMatch(/^data:image\/png;base64,/);
    expect(result.uri).toMatch(/^web\+stellar:pay\?/);
  });

  it('returns SVG markup when format is "svg"', async () => {
    const result = await StellarPayLink.generateQrCode(
      { destination: VALID_DESTINATION, amount: '1.00', assetCode: 'XLM' },
      { format: 'svg' },
    );
    expect(result.format).toBe('svg');
    expect(result.data).toContain('<svg');
  });

  it('returns terminal ASCII when format is "terminal"', async () => {
    const result = await StellarPayLink.generateQrCode(
      { destination: VALID_DESTINATION, amount: '1.00', assetCode: 'XLM' },
      { format: 'terminal' },
    );
    expect(result.format).toBe('terminal');
    expect(typeof result.data).toBe('string');
    expect(result.data.length).toBeGreaterThan(0);
  });

  it('propagates ValidationError before attempting QR generation', async () => {
    await expect(
      StellarPayLink.generateQrCode({ destination: 'BADKEY', amount: '1', assetCode: 'XLM' }),
    ).rejects.toThrow(ValidationError);
  });
});
