import { Router } from "express";
import { getParticipantByISPB } from "./pix.controller";

const router = Router();
/**
 * @swagger
 * /pix/participants/{ispb}:
 *   get:
 *     summary: Busca um participante do PIX pelo ISPB
 *     tags: [PIX]
 *     parameters:
 *       - in: path
 *         name: ispb
 *         required: true
 *         schema:
 *           type: string
 *         description: Código ISPB da instituição
 *     responses:
 *       200:
 *         description: Participante encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParticipantResponse'
 *       404:
 *         description: Participante não encontrado
 *       503:
 *         description: Serviço do BCB indisponível
 */
router.get("/participants/:ispb", getParticipantByISPB);

export default router;
