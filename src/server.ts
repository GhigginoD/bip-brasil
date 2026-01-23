import express from "express";
import "reflect-metadata";
import { setupSwagger } from "./config/swagger";
import pixRoutes from "./modules/pix/pix.routes";

const PORT = process.env.PORT || 3000;
const app = express();
setupSwagger(app);

app.use(express.json());
app.use("/pix", pixRoutes);
app.listen(PORT, () => {
  console.log(`PIX Service running on port ${PORT}`);
});
export default app;
