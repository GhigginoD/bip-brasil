import { Router } from "express";
import { getParticipantByISPB } from "./pix.controller";

const router = Router();

router.get("/participants/:ispb", getParticipantByISPB);

export default router;
