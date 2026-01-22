import express from "express";
import pixRoutes from "./routes/pix.routes";

export const app = express();

app.use(express.json());
app.use("/pix", pixRoutes);
