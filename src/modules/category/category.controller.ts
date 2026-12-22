import type { NextFunction, Request, Response } from "express";
import { categoryService } from "./category.service.js";
import {
  isNonEmptyString,
  throwIfInvalid,
  type FieldErrors,
} from "../../utils/validation.js";

const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body ?? {};
    const errors: FieldErrors = {};

    if (!isNonEmptyString(name)) {
      errors.name = "Category name is required";
    }

    throwIfInvalid(errors);

    const category = await categoryService.createCategory(name);

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const listCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await categoryService.listCategories();

    res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const categoryController = {
  createCategory,
  listCategories,
};