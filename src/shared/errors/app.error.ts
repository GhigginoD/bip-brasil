export class AppError extends Error {
  readonly statusCode: number;
  readonly cause?: unknown;

  constructor(message: string, statusCode = 500, cause?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.cause = cause;
  }
}
