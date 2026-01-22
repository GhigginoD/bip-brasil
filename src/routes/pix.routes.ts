import { Request, Response, Router } from "express";
import { getParticipantByIspb } from "../services/pix.service";

const router = Router();
router.get("", (req: Request, res: Response) => {
  res.json({ title: "hello" });
});
router.get("/participants/:ispb", async (req: Request, res: Response) => {
  try {
    const rawIspb = req.params.ispb;

    const ispb = Array.isArray(rawIspb) ? rawIspb[0] : rawIspb;

    const participant = await getParticipantByIspb(ispb);

    if (!participant) {
      return res.status(404).json({ error: "Participant not found" });
    }

    res.json(participant);
  } catch (error) {
    console.error("Error fetching participant", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
