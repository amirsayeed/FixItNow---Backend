import type { NextFunction, Request, Response } from "express";
import { availabilityService } from "./availability.service.js";
import { throwIfInvalid, type FieldErrors } from "../../utils/validation.js";

const createSlot = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startTime, endTime } = req.body ?? {};
    const errors: FieldErrors = {};

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (typeof startTime !== "string" || Number.isNaN(start.getTime())) {
      errors.startTime = "Valid start time is required";
    }

    if (typeof endTime !== "string" || Number.isNaN(end.getTime())) {
      errors.endTime = "Valid end time is required";
    }

    if (!errors.startTime && !errors.endTime && end <= start) {
      errors.endTime = "End time must be after start time";
    }

    throwIfInvalid(errors);

    const slot = await availabilityService.createSlot(req.user!.id, start, end);

    res.status(201).json({
      success: true,
      message: "Availability slot created successfully",
      data: slot,
    });
  } catch (error) {
    next(error);
  }
};

const listOwnSlots = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const slots = await availabilityService.listOwnSlots(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Availability fetched successfully",
      data: slots,
    });
  } catch (error) {
    next(error);
  }
};

export const availabilityController = {
  createSlot,
  listOwnSlots,
};