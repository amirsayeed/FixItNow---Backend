import type { NextFunction, Request, Response } from "express";
import { publicService } from "./public.service.js";
import { throwIfInvalid, type FieldErrors } from "../../utils/validation.js";

const readString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;

const readNumber = (value: unknown, field: string, errors: FieldErrors): number | undefined => {
  if (value === undefined) return undefined;

  const parsed = typeof value === "string" ? Number(value) : NaN;

  if (value === "" || Number.isNaN(parsed) || parsed < 0) {
    errors[field] = `${field} must be a number, 0 or more`;
    return undefined;
  }

  return parsed;
};

const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await publicService.listActiveCategories();

    res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

const getServices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const errors: FieldErrors = {};

    const filters = {
      categoryId: readString(req.query.categoryId),
      location: readString(req.query.location),
      search: readString(req.query.search),
      minPrice: readNumber(req.query.minPrice, "minPrice", errors),
      maxPrice: readNumber(req.query.maxPrice, "maxPrice", errors),
      minRating: readNumber(req.query.minRating, "minRating", errors),
    };

    throwIfInvalid(errors);

    const services = await publicService.listServices(filters);

    res.status(200).json({
      success: true,
      message: "Services fetched successfully",
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

const getTechnicians = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const errors: FieldErrors = {};

    const filters = {
      location: readString(req.query.location),
      search: readString(req.query.search),
      minRating: readNumber(req.query.minRating, "minRating", errors),
    };

    throwIfInvalid(errors);

    const technicians = await publicService.listTechnicians(filters);

    res.status(200).json({
      success: true,
      message: "Technicians fetched successfully",
      data: technicians,
    });
  } catch (error) {
    next(error);
  }
};

const getTechnicianById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const technician = await publicService.getTechnicianById(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Technician fetched successfully",
      data: technician,
    });
  } catch (error) {
    next(error);
  }
};

export const publicController = {
  getCategories,
  getServices,
  getTechnicians,
  getTechnicianById,
};