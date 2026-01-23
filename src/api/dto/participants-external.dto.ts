import { Expose, Transform } from "class-transformer";
import { IsNotEmpty, IsString, Length } from "class-validator";
import { normalizeISPB } from "../../utils/normalize-ispb";

export class PixParticipantExternal {
  @Expose()
  @Transform(({ value }) => normalizeISPB(value))
  @IsString()
  @IsNotEmpty()
  @Length(8, 8)
  ispb!: string;

  @Expose()
  nome!: string;

  @Expose({ name: "nome_reduzido" })
  @IsString()
  @IsNotEmpty()
  nomeReduzido!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  cnpj!: string;
}
