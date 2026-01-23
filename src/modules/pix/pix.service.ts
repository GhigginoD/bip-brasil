import { getPixParticipants } from "../../api/bcb.client";
import { NotFoundError } from "../../shared/errors/not-found.error";
import { formatISPB } from "../../utils/format-ispb";
import { normalizeISPB } from "../../utils/normalize-ispb";
import { ParticipantResponseDto } from "./dto/participant-response.dto";

let cache: ParticipantResponseDto[] | null = null;
let cacheTimestamp = 0;

// Default 5 minutos
const CACHE_TTL_MS = Number(process.env.CACHE_TTL_SECONDS) || 5 * 60 * 1000;

class PixService {
  async findParticipantByISPB(
    ispbParam: string,
  ): Promise<ParticipantResponseDto> {
    const ispbNormalizado = normalizeISPB(ispbParam);
    const now = Date.now();

    if (!cache || now - cacheTimestamp > CACHE_TTL_MS) {
      cache = await getPixParticipants();
      cacheTimestamp = now;
    }

    const participant = cache.find((p) => p.ispb === ispbNormalizado);

    if (!participant) throw new NotFoundError("Participante não encontrado");
    return {
      ...participant,
      ispb: formatISPB(ispbParam),
    };
  }
}
export const pixService = new PixService();
