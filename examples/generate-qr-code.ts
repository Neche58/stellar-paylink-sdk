/**
 * Example: Generate a QR code for a Stellar payment link.
 *
 * Demonstrates all three output formats: dataURL, SVG, and terminal ASCII.
 *
 * Run:  npx ts-node examples/generate-qr-code.ts
 */
import { StellarPayLink } from '../src';

const paymentOptions = {
  destination: 'GABJLI7YTLZEZJXFGCO3OQFNQFX7RO7FMZR7BZ5KLQZFLIZFZJ3DPXP',
  amount: '10.00',
  assetCode: 'USDC',
  assetIssuer: 'GBBD47IF6LWK7P7MDEVSCWTTCJM42UWARQ3RLUFQZRQCLRKLBWBHYFGA',
};

async function main(): Promise<void> {
  // 1. PNG data URL (embed in <img> tag or save to file)
  const png = await StellarPayLink.generateQrCode(paymentOptions, { format: 'dataURL', size: 300 });
  console.log('PNG Data URL (first 80 chars):', png.data.slice(0, 80), '...');

  // 2. SVG string (embed inline in HTML)
  const svg = await StellarPayLink.generateQrCode(paymentOptions, { format: 'svg' });
  console.log('\nSVG (first 100 chars):', svg.data.slice(0, 100), '...');

  // 3. Terminal ASCII (handy for CLI tools or logging)
  const terminal = await StellarPayLink.generateQrCode(paymentOptions, { format: 'terminal' });
  console.log('\nTerminal QR:\n', terminal.data);
}

main().catch(console.error);
