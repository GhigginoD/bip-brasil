import { plainToInstance } from "class-transformer";
import { AppError } from "../shared/errors/app.error";
import { ExternalServiceError } from "../shared/errors/external.error";
import { httpGet } from "../shared/http/http.client";
import { logger } from "../shared/logger/logger";
import { ParticipantDTO } from "./dto/participant.dto";
import { PixParticipantResponse } from "./dto/participants-response.dto";

const BCB_CONFIG = {
  timeout: 3000,
  retries: 1,
};

export async function getPixParticipants(): Promise<ParticipantDTO[]> {
  const rawData = await fetchBcbData();
  const dtos = plainToInstance(ParticipantDTO, rawData, {
    excludeExtraneousValues: true,
  });
  return dtos;
}

async function fetchBcbData(): Promise<PixParticipantResponse[]> {
  try {
    const url = process.env.BCB_PIX_URL;
    if (!url)
      throw new AppError("variavel de ambiente [BCB_PIX_URL] não cadastrada");

    return await httpGet<PixParticipantResponse[]>(url, BCB_CONFIG);
  } catch (error) {
    logger.error("Falha ao buscar o pix dos participantes.", error);
    throw new ExternalServiceError("BCB PIX serviço indisponível", error);
  }
}
