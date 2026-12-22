import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  // Malformed JSON in the request body
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
      errorDetails: null,
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errorDetails: err.errorDetails,
    });
  }

  const message = err instanceof Error ? err.message : "Internal server error";

  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal server error",
    errorDetails: process.env.NODE_ENV === "development" ? message : null,
  });
};