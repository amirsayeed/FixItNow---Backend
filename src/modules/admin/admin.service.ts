import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";

const listUsers = async () => {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

const updateUserStatus = async (adminId: string, userId: string, status: "ACTIVE" | "BANNED") => {
  if (adminId === userId) {
    throw new AppError(400, "You cannot change your own status");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  if (user.role === "ADMIN") {
    throw new AppError(400, "Admin accounts cannot be banned or unbanned here");
  }

  return prisma.user.update({
    where: { id: userId },
    data: { status },
    select: { id: true, name: true, email: true, role: true, status: true, updatedAt: true },
  });
};

const listAllBookings = async () => {
  return prisma.booking.findMany({
    select: {
      id: true,
      status: true,
      address: true,
      createdAt: true,
      customer: { select: { id: true, name: true } },
      technician: { select: { id: true, user: { select: { name: true } } } },
      service: { select: { id: true, title: true, price: true } },
      availability: { select: { startTime: true, endTime: true } },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const adminService = {
  listUsers,
  updateUserStatus,
  listAllBookings,
};