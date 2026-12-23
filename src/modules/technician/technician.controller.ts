import type { NextFunction, Request, Response } from "express";
import { technicianService } from "./technician.service.js";
import { throwIfInvalid, type FieldErrors } from "../../utils/validation.js";

const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bio, experienceYears, location } = req.body ?? {};
    const errors: FieldErrors = {};

    if (bio !== undefined && typeof bio !== "string") {
      errors.bio = "Bio must be a string";
    }

    if (
      experienceYears !== undefined &&
      (!Number.isInteger(experienceYears) || experienceYears < 0)
    ) {
      errors.experienceYears = "Experience years must be a whole number, 0 or more";
    }

    if (location !== undefined && typeof location !== "string") {
      errors.location = "Location must be a string";
    }

    throwIfInvalid(errors);

    const profile = await technicianService.updateProfile(req.user!.id, {
      bio,
      experienceYears,
      location,
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

const listBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await technicianService.listBookings(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings fetched successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body ?? {};
    const allowedActions = ["ACCEPTED", "DECLINED", "IN_PROGRESS", "COMPLETED"];

    if (typeof status !== "string" || !allowedActions.includes(status)) {
      throwIfInvalid({ status: "Status must be ACCEPTED, DECLINED, IN_PROGRESS, or COMPLETED" });
    }

    const booking = await technicianService.updateBookingStatus(
      req.user!.id,
      req.params.id as string,
      status as "ACCEPTED" | "DECLINED" | "IN_PROGRESS" | "COMPLETED",
    );

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const technicianController = {
  updateProfile,
  listBookings,
  updateBookingStatus,
};