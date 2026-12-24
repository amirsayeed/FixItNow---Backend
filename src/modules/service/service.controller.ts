import type { NextFunction, Request, Response } from "express";
import { serviceService } from "./service.service.js";
import {
  isNonEmptyString,
  throwIfInvalid,
  type FieldErrors,
} from "../../utils/validation.js";

const createService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // console.log("Body received:", req.body);
    const { categoryId, title, description, price } = req.body ?? {};
    const errors: FieldErrors = {};

    if (!isNonEmptyString(categoryId)) {
      errors.categoryId = "Category ID is required";
    }

    if (!isNonEmptyString(title)) {
      errors.title = "Title is required";
    }

    if (description !== undefined && typeof description !== "string") {
      errors.description = "Description must be a string";
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      errors.price = "Price must be a number greater than 0";
    }

    throwIfInvalid(errors);

    const service = await serviceService.createService(req.user!.id, {
      categoryId,
      title,
      description,
      price,
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

const listOwnServices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const services = await serviceService.listOwnServices(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Services fetched successfully",
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

const updateService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { categoryId, title, description, price } = req.body ?? {};
    const errors: FieldErrors = {};

    if (categoryId !== undefined && !isNonEmptyString(categoryId)) {
      errors.categoryId = "Category ID must be a non-empty string";
    }

    if (title !== undefined && !isNonEmptyString(title)) {
      errors.title = "Title cannot be empty";
    }

    if (description !== undefined && typeof description !== "string") {
      errors.description = "Description must be a string";
    }

    if (
      price !== undefined &&
      (typeof price !== "number" || !Number.isFinite(price) || price <= 0)
    ) {
      errors.price = "Price must be a number greater than 0";
    }

    throwIfInvalid(errors);

    const service = await serviceService.updateService(req.user!.id, req.params.id as string, {
      categoryId,
      title,
      description,
      price,
    });

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await serviceService.deleteService(req.user!.id, req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const serviceController = {
  createService,
  listOwnServices,
  updateService,
  deleteService,
};