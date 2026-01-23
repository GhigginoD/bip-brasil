import "reflect-metadata"; // Necessário para class-transformer funcionar nos testes
import { getPixParticipants } from "../../src/api/bcb.client";
import { ParticipantResponseDto } from "../../src/modules/pix/dto/participant-response.dto";
import { AppError } from "../../src/shared/errors/app.error";
import { ExternalServiceError } from "../../src/shared/errors/external.error";
import * as http from "../../src/shared/http/http.client";

describe("Integration: BCB Client", () => {
  // Guardar o env original para restaurar depois
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
    process.env = {
      ...originalEnv,
      BCB_PIX_URL: "http://api-bcb-fake.com/pix",
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("should return a list of ParticipantDTO when the API responds successfully", async () => {
    const mockRawData = [
      {
        ispb: "12345678",
        nome: "Banco Teste A",
        campo_extra_que_nao_existe_no_dto: "lixo",
      },
    ];

    jest.spyOn(http, "httpGet").mockResolvedValue(mockRawData);

    const result = await getPixParticipants();

    // 4. Asserções
    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(ParticipantResponseDto);
    expect(result[0].ispb).toBe("12345678");

    // @ts-ignore
    expect(result[0].campo_extra_que_nao_existe_no_dto).toBeUndefined();
  });

  it("should throw ExternalServiceError when the BCB API fails (Timeout/500)", async () => {
    jest
      .spyOn(http, "httpGet")
      .mockRejectedValue(new AppError("Connection timed out"));

    await expect(getPixParticipants()).rejects.toThrow(ExternalServiceError);
    await expect(getPixParticipants()).rejects.toThrow(
      "BCB PIX serviço indisponível",
    );
  });

  it("should throw ExternalServiceError when the environment variable is not set", async () => {
    delete process.env.BCB_PIX_URL;
    await expect(getPixParticipants()).rejects.toThrow(ExternalServiceError);
  });
});
