import express, { Application } from "express";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import { AppRoutes } from "./routes";
import {
  expressMiddlewares,
  notFoundRoutes,
} from "./middlewares/expressMiddlewares";
import dotenv from "dotenv";

dotenv.config();

const app: Application = express();

// middlewares
expressMiddlewares(app);

// health check
app.get("/", async (req, res) => {
  res.status(200).json({
    statusCode: 200,
    success: true,
    message: "DeenHub application is up and running",
    data: null,
  });
});

// applications routes
app.use("/api", AppRoutes);

// global error handler
app.use(globalErrorHandler.globalErrorHandler);

// app route not found
notFoundRoutes(app);

export default app;
