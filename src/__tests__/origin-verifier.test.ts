import { verifyOriginDomain } from '../origin-verifier';

const VALID_KEY = 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP';

function mockFetch(status: number, body: string): void {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(body),
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('verifyOriginDomain', () => {
  it('returns valid=true when stellar.toml has a valid URI_REQUEST_SIGNING_KEY', async () => {
    mockFetch(200, `NETWORK_PASSPHRASE="Test"\nURI_REQUEST_SIGNING_KEY="${VALID_KEY}"\n`);

    const result = await verifyOriginDomain('shop.example.com');

    expect(result.valid).toBe(true);
    expect(result.signingKey).toBe(VALID_KEY);
    expect(result.message).toContain('shop.example.com');
  });

  it('returns valid=false when stellar.toml is missing URI_REQUEST_SIGNING_KEY', async () => {
    mockFetch(200, `NETWORK_PASSPHRASE="Test"\nHOME_DOMAIN="example.com"\n`);

    const result = await verifyOriginDomain('shop.example.com');

    expect(result.valid).toBe(false);
    expect(result.signingKey).toBeUndefined();
  });

  it('returns valid=false when URI_REQUEST_SIGNING_KEY is not a valid Stellar key', async () => {
    mockFetch(200, `URI_REQUEST_SIGNING_KEY="NOTAVALIDKEY"\n`);

    const result = await verifyOriginDomain('shop.example.com');

    expect(result.valid).toBe(false);
    expect(result.message).toContain('not a valid Stellar public key');
  });

  it('returns valid=false when stellar.toml returns a non-200 status', async () => {
    mockFetch(404, '');

    const result = await verifyOriginDomain('shop.example.com');

    expect(result.valid).toBe(false);
    expect(result.message).toContain('404');
  });

  it('returns valid=false when fetch throws a network error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network failure'));

    const result = await verifyOriginDomain('shop.example.com');

    expect(result.valid).toBe(false);
    expect(result.message).toContain('Network failure');
  });

  it('returns valid=false for an empty domain string', async () => {
    const result = await verifyOriginDomain('');
    expect(result.valid).toBe(false);
    expect(result.message).toContain('non-empty');
  });
});
