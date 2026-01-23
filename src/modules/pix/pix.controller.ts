import { Request, Response } from "express";
import { AppError } from "../../shared/errors/app.error";
import { pixService } from "./pix.service";

export async function getParticipantByISPB(req: Request, res: Response) {
  try {
    const participant = await pixService.findParticipantByISPB(
      req.params.ispb as string,
    );
    res.json(participant);
  } catch (error) {
    if (error instanceof AppError)
      return res.status(error.statusCode).json({ error: error.message });
    return res.status(500).json({ error: "Internal server error" });
  }
}
