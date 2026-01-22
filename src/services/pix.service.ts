import { getCache, setCache } from "../cache/cache";
import { fetchPixParticipants } from "../clients/bcb.client";
import { PixParticipant } from "../types/participant.type";

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

function normalizeIspb(ispb: string | number): string {
  return String(ispb).padStart(8, "0");
}

export async function getParticipantByIspb(
  ispb: string,
): Promise<PixParticipant | undefined> {
  let participants = getCache<PixParticipant[]>();

  if (!participants) {
    participants = await fetchPixParticipants();
    setCache(participants, CACHE_TTL);
  }

  const normalized = normalizeIspb(ispb);

  return participants.find((p) => normalizeIspb(p.ispb) === normalized);
}
