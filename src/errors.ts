import type { FieldError } from './types';

/**
 * Base error class for all StellarPayLink errors.
 */
export class StellarPayLinkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StellarPayLinkError';
    // Maintain proper prototype chain in transpiled environments
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when input validation fails before generating a URI.
 */
export class ValidationError extends StellarPayLinkError {
  /** Structured list of field-level errors. */
  public readonly fieldErrors: FieldError[];

  constructor(fieldErrors: FieldError[]) {
    const summary = fieldErrors.map((e) => `[${e.field}] ${e.message}`).join('; ');
    super(`Validation failed: ${summary}`);
    this.name = 'ValidationError';
    this.fieldErrors = fieldErrors;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when QR code generation fails.
 */
export class QrCodeGenerationError extends StellarPayLinkError {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(`QR code generation failed: ${message}`);
    this.name = 'QrCodeGenerationError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when a URI cannot be parsed.
 */
export class UriParseError extends StellarPayLinkError {
  constructor(message: string) {
    super(`URI parse error: ${message}`);
    this.name = 'UriParseError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
