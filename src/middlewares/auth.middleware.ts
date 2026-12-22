import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";
import { verifyToken } from "../utils/jwt.js";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const header = req.headers.authorization;

    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "Authentication token is required");
    }

    const token = header.slice("Bearer ".length).trim();

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    // Check the database on every request, so a ban takes effect immediately
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, status: true },
    });

    if (!user) {
      throw new AppError(401, "User no longer exists");
    }

    if (user.status === "BANNED") {
      throw new AppError(403, "Your account has been banned");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};