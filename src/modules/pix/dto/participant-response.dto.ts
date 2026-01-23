import { Expose } from "class-transformer";

/**
 * @swagger
 * components:
 *   schemas:
 *     ParticipantResponse:
 *       type: object
 *       properties:
 *         ispb:
 *           type: string
 *           example: "00000208"
 *         nome:
 *           type: string
 *           example: "BRB - BANCO DE BRASILIA S.A."
 *         nomeReduzido:
 *           type: string
 *           example: "BRB - BCO DE BRASILIA S.A."
 *         cnpj:
 *           type: string
 *           example: "00000208000100"
 */
export class ParticipantResponseDto {
  @Expose()
  ispb!: string;

  @Expose()
  nome!: string;

  @Expose()
  nomeReduzido!: string;

  @Expose()
  cnpj!: string;
}
