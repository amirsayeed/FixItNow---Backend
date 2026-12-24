import { prisma } from "../../lib/prisma.js";

const updateProfile = async (userId: string, name: string) => {
  return prisma.user.update({
    where: { id: userId },
    data: { name: name.trim() },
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
};

export const customerService = {
  updateProfile,
};