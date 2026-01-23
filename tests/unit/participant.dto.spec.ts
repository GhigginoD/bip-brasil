import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";
import { ParticipantDTO } from "../../src/api/dto/participant.dto";

describe("ParticipantDTO", () => {
  it("should validate a correct participant", () => {
    const dto = plainToInstance(ParticipantDTO, {
      ispb: "12345678",
      nome: "Banco de Teste Bip Brasil",
      nome_reduzido: "banco teste",
      cnpj: "123456",
    });

    const errors = validateSync(dto);
    expect(errors.length).toBe(0);
  });

  it("should reject invalid ISPB", () => {
    const dto = plainToInstance(ParticipantDTO, {
      ispb: "ABCDEFGH",
      name: "Banco Teste",
      nome_reduzido: "Banco teste",
      cnpj: "123456",
    });

    const errors = validateSync(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
