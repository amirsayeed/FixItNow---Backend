import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service.js";
import { AppError } from "../../errors/AppError.js";
import { isNonEmptyString, isValidEmail, throwIfInvalid, type FieldErrors } from "../../utils/validation.js";
import type { RegistrableRole } from "./auth.interface.js";

const ALLOWED_ROLES: RegistrableRole[] = ["CUSTOMER", "TECHNICIAN"];

const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role } = req.body ?? {};
    const errors: FieldErrors = {};

    if (!isNonEmptyString(name)) {
      errors.name = "Name is required";
    }

    if (!isNonEmptyString(email) || !isValidEmail(email)) {
      errors.email = "A valid email is required";
    }

    if (typeof password !== "string" || password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (!ALLOWED_ROLES.includes(role)) {
      errors.role = "Role must be CUSTOMER or TECHNICIAN";
    }

    throwIfInvalid(errors);

    const user = await authService.registerUser({
      name,
      email,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body ?? {};
      const errors: FieldErrors = {};
  
      if (!isNonEmptyString(email) || !isValidEmail(email)) {
        errors.email = "A valid email is required";
      }
  
      if (!isNonEmptyString(password)) {
        errors.password = "Password is required";
      }
  
      throwIfInvalid(errors);
  
      const result = await authService.loginUser({ email, password });
  
      res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      next(error);
    }
};

const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.getCurrentUser(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Current user fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  register,
  login,
  me
};