import type { NextFunction, Request, Response } from "express";
import { paymentService } from "./payment.service.js";
import {
  isNonEmptyString,
  throwIfInvalid,
  type FieldErrors,
} from "../../utils/validation.js";
import { AppError } from "../../errors/AppError.js";

const createPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bookingId } = req.body ?? {};
    const errors: FieldErrors = {};

    if (!isNonEmptyString(bookingId)) {
      errors.bookingId = "Booking ID is required";
    }

    throwIfInvalid(errors);

    const payment = await paymentService.createPayment(req.user!.id, bookingId);

    res.status(201).json({
      success: true,
      message: "Payment session created successfully",
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

const readField = (value: unknown): string => (typeof value === "string" ? value : "");

const success = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const transactionId = readField(req.body?.tran_id);
    const valId = readField(req.body?.val_id);

    if (!transactionId || !valId) {
      throw new AppError(400, "Missing transaction details");
    }

    const result = await paymentService.handleSuccess(transactionId, valId);

    res.status(200).json({ success: true, message: "Payment successful", data: result });
  } catch (error) {
    next(error);
  }
};

const fail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const transactionId = readField(req.body?.tran_id);

    if (!transactionId) {
      throw new AppError(400, "Missing transaction ID");
    }

    const result = await paymentService.handleFailure(transactionId);

    res.status(200).json({ success: false, message: "Payment failed", data: result });
  } catch (error) {
    next(error);
  }
};

const cancel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const transactionId = readField(req.body?.tran_id);

    if (!transactionId) {
      throw new AppError(400, "Missing transaction ID");
    }

    const result = await paymentService.handleFailure(transactionId);

    res.status(200).json({ success: false, message: "Payment cancelled", data: result });
  } catch (error) {
    next(error);
  }
};

// Server-to-server notification from SSLCommerz, same verification as success
const ipn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = readField(req.body?.status);
    const transactionId = readField(req.body?.tran_id);
    const valId = readField(req.body?.val_id);

    if (status === "VALID" && transactionId && valId) {
      await paymentService.handleSuccess(transactionId, valId);
    }

    res.status(200).json({ success: true, message: "IPN received" });
  } catch (error) {
    next(error);
  }
};

const listPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await paymentService.listPayments(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Payments fetched successfully",
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

const getPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await paymentService.getPayment(req.user!.id, req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Payment fetched successfully",
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

export const paymentController = {
  createPayment,
  success,
  fail,
  cancel,
  ipn,
  listPayments,
  getPayment,
};