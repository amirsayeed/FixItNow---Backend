import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service.js";
import {
  isNonEmptyString,
  throwIfInvalid,
  type FieldErrors,
} from "../../utils/validation.js";

const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { serviceId, availabilityId, address } = req.body ?? {};
    const errors: FieldErrors = {};

    if (!isNonEmptyString(serviceId)) {
      errors.serviceId = "Service ID is required";
    }

    if (!isNonEmptyString(availabilityId)) {
      errors.availabilityId = "Availability ID is required";
    }

    if (!isNonEmptyString(address)) {
      errors.address = "Address is required";
    }

    throwIfInvalid(errors);

    const booking = await bookingService.createBooking(req.user!.id, {
      serviceId,
      availabilityId,
      address,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const listBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await bookingService.listBookings(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings fetched successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const getBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await bookingService.getBooking(req.user!.id, req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Booking fetched successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await bookingService.cancelBooking(req.user!.id, req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  listBookings,
  getBooking,
  cancelBooking
};