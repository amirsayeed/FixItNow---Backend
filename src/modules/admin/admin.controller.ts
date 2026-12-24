import type { NextFunction, Request, Response } from "express";
import { adminService } from "./admin.service.js";
import { throwIfInvalid } from "../../utils/validation.js";

const listUsers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await adminService.listUsers();

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body ?? {};

    if (status !== "ACTIVE" && status !== "BANNED") {
      throwIfInvalid({ status: "Status must be ACTIVE or BANNED" });
    }

    const user = await adminService.updateUserStatus(
      req.user!.id,
      req.params.id as string,
      status,
    );

    res.status(200).json({
      success: true,
      message: `User ${status === "BANNED" ? "banned" : "unbanned"} successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const listAllBookings = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await adminService.listAllBookings();

    res.status(200).json({
      success: true,
      message: "Bookings fetched successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const adminController = {
  listUsers,
  updateUserStatus,
  listAllBookings,
};