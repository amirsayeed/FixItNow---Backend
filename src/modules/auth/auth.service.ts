import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";
import { hashPassword } from "../../utils/password.js";
import type { RegisterInput } from "./auth.interface.js";
import { comparePassword } from "../../utils/password.js";
import { generateToken } from "../../utils/jwt.js";
import type { LoginInput } from "./auth.interface.js";

const registerUser = async (input: RegisterInput) => {
  const email = input.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError(409, "Email is already registered", {
      email: "This email is already in use",
    });
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      passwordHash,
      role: input.role,
      technician:
        input.role === "TECHNICIAN" ? { create: {} } : undefined,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
};

const loginUser = async (input: LoginInput) => {
    const email = input.email.trim().toLowerCase();
  
    const user = await prisma.user.findUnique({
      where: { email },
    });
  
    // Same message for unknown email and wrong password, so attackers can't check which emails exist
    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }
  
    const isPasswordValid = await comparePassword(input.password, user.passwordHash);
  
    if (!isPasswordValid) {
      throw new AppError(401, "Invalid email or password");
    }
  
    if (user.status === "BANNED") {
      throw new AppError(403, "Your account has been banned");
    }
  
    const token = generateToken({ userId: user.id, role: user.role });
  
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  };

const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return user;
};

export const authService = {
  registerUser,
  loginUser,
  getCurrentUser
};