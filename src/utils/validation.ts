import { AppError } from "../errors/AppError.js";

export type FieldErrors = Record<string, string>;

export const throwIfInvalid = (errors: FieldErrors): void => {
  if (Object.keys(errors).length > 0) {
    throw new AppError(400, "Validation failed", errors);
  }
};

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);