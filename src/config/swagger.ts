import { Express } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

export function setupSwagger(app: Express) {
  const options = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "API de Participantes PIX",
        version: "1.0.0",
        description: "API de consulta de participantes do PIX",
      },
    },
    apis: ["./src/modules/**/*.ts", "./src/api/**/*.ts"],
  };

  const spec = swaggerJsdoc(options);

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));
}
