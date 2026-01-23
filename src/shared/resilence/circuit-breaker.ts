import { ExternalServiceError } from "../errors/external.error";
import { logger } from "../logger/logger";

export enum CircuitState {
  CLOSED = "CLOSED",
  OPEN = "OPEN",
  HALF_OPEN = "HALF_OPEN",
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failures = 0;
  private lastFailureTime = 0;

  constructor(
    private readonly failureThreshold = 3,
    private readonly resetTimeoutMs = 15_000,
  ) {}

  async exec<T>(action: () => Promise<T>): Promise<T> {
    const now = Date.now();

    // Circuito aberto -> bloqueia chamadas
    if (this.state === CircuitState.OPEN) {
      if (now - this.lastFailureTime > this.resetTimeoutMs) {
        // tempo passou -> testar serviço
        this.state = CircuitState.HALF_OPEN;
        logger.warn("Circuit breaker HALF_OPEN (testing external service)");
      } else {
        logger.error("Circuit breaker OPEN - request blocked");
        throw new ExternalServiceError("Circuit breaker OPEN");
      }
    }

    try {
      const result = await action();
      if (this.state !== CircuitState.CLOSED) {
        logger.info("Circuit breaker CLOSED (service recovered)");
      }
      // sucesso -> reset total
      this.onSuccess();
      return result;
    } catch (error) {
      // falha -> contabiliza
      this.onFailure();
      throw error;
    }
  }

  private onSuccess() {
    this.failures = 0;
    this.state = CircuitState.CLOSED;
  }

  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();

    logger.error(`External service failure - ${this.failures} times`);

    if (this.failures >= this.failureThreshold) {
      this.state = CircuitState.OPEN;
      logger.error("Circuit breaker OPENED");
    }
  }
}
