import express from "express";
import { notFound } from "./middlewares/notFound.js";
import { globalErrorHandler } from "./middlewares/globalErrorHandler.js";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "FixItNow API is running" });
});

app.use(notFound);
app.use(globalErrorHandler);

export default app;