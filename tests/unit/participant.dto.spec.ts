import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";
import { PixParticipantExternal } from "../../src/api/dto/participants-external.dto";

describe("ParticipantDTO", () => {
  it("should validate a correct participant", () => {
    const dto = plainToInstance(PixParticipantExternal, {
      ispb: "12345678",
      nome: "Banco de Teste Bip Brasil",
      nome_reduzido: "banco teste",
      cnpj: "123456",
    });

    const errors = validateSync(dto);
    expect(errors.length).toBe(0);
  });

  it("should reject invalid ISPB", () => {
    const dto = plainToInstance(PixParticipantExternal, {
      ispb: "ABCDEFGH",
      name: "Banco Teste",
      nome_reduzido: "Banco teste",
      cnpj: "123456",
    });

    const errors = validateSync(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
