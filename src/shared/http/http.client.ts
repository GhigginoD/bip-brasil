import axios from "axios";
import { HttpRequestOptions } from "./http.types";

const DEFAULT_TIMEOUT = 3000;
const DEFAULT_RETRIES = 1;

export async function httpGet<T>(
  url: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const timeout = options.timeout ?? DEFAULT_TIMEOUT;
  const retries = options.retries ?? DEFAULT_RETRIES;

  let lastError: unknown;

  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      const response = await axios.get<T>(url, { timeout });
      return response.data;
    } catch (error) {
      lastError = error;

      if (attempt > retries) {
        break;
      }
    }
  }

  throw lastError;
}
