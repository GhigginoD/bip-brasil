import { getPixParticipants } from "../../api/bcb.client";
import { Participant } from "../../models/participant.model";
import { NotFoundError } from "../../shared/errors/not-found.error";
import { normalizeISPB } from "../../utils/normalize-ispb";

let cache: Participant[] | null = null;

class PixService {
  async findParticipantByISPB(ispbParam: string): Promise<Participant> {
    const ispb = normalizeISPB(ispbParam);

    if (!cache) cache = await getPixParticipants();

    const participant = cache.find((p) => p.ispb === ispb);

    if (!participant) throw new NotFoundError("Participante não encontrado");

    return participant;
  }
}
export const pixService = new PixService();
