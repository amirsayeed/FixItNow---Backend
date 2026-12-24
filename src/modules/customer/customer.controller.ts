import type { NextFunction, Request, Response } from "express";
import { customerService } from "./customer.service.js";
import {
  isNonEmptyString,
  throwIfInvalid,
  type FieldErrors,
} from "../../utils/validation.js";

const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body ?? {};
    const errors: FieldErrors = {};

    if (!isNonEmptyString(name)) {
      errors.name = "Name is required";
    }

    throwIfInvalid(errors);

    const user = await customerService.updateProfile(req.user!.id, name);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const customerController = {
  updateProfile,
};