import axios from "axios";
import { PixParticipant } from "../types/participant.type";

const client = axios.create({
  timeout: 3000,
});

export async function fetchPixParticipants(): Promise<PixParticipant[]> {
  const url = process.env.BCB_PIX_URL as string;
  const response = await client.get<PixParticipant[]>(url);
  return response.data;
}
