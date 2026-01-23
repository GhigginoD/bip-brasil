import { plainToInstance } from "class-transformer";
import { ParticipantResponseDto } from "../modules/pix/dto/participant-response.dto";
import { AppError } from "../shared/errors/app.error";
import { ExternalServiceError } from "../shared/errors/external.error";
import { httpGet } from "../shared/http/http.client";
import { logger } from "../shared/logger/logger";
import { CircuitBreaker } from "../shared/resilence/circuit-breaker";
import { PixParticipantExternal } from "./dto/participants-external.dto";

const BCB_CONFIG = {
  timeout: 3000,
  retries: 1,
};

const circuitBreaker = new CircuitBreaker(
  3, // 3 falhas seguidas
  15_000, // 15s bloqueado
);

export async function getPixParticipants(): Promise<ParticipantResponseDto[]> {
  const rawData = await fetchBcbData();
  const dtos = plainToInstance(ParticipantResponseDto, rawData, {
    excludeExtraneousValues: true,
  });
  return dtos;
}

async function fetchBcbData(): Promise<PixParticipantExternal[]> {
  try {
    const url = process.env.BCB_PIX_URL;
    if (!url)
      throw new AppError("variavel de ambiente [BCB_PIX_URL] não cadastrada");
    return await circuitBreaker.exec(async () => {
      const data = await httpGet<PixParticipantExternal[]>(url, BCB_CONFIG);
      return plainToInstance(PixParticipantExternal, data, {
        excludeExtraneousValues: true,
      });
    });
  } catch (error) {
    logger.error("Falha ao buscar o pix dos participantes.", error);
    throw new ExternalServiceError("BCB PIX serviço indisponível", error);
  }
}
