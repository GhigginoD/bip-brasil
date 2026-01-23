import { AppError } from "./app.error";

export class ExternalServiceError extends AppError {
  constructor(message: string, cause?: unknown) {
    super(message, 503, cause);
  }
}
