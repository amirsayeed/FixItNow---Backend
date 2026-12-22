import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";
import type { UpdateProfileInput } from "./technician.interface.js";

const updateProfile = async (userId: string, input: UpdateProfileInput) => {
  const profile = await prisma.technicianProfile.findUnique({
    where: { userId },
  });

  if (!profile) {
    throw new AppError(404, "Technician profile not found");
  }

  return prisma.technicianProfile.update({
    where: { userId },
    data: {
      bio: input.bio,
      experienceYears: input.experienceYears,
      location: input.location,
    },
    select: {
      id: true,
      userId: true,
      bio: true,
      experienceYears: true,
      location: true,
      averageRating: true,
    },
  });
};

export const technicianService = {
  updateProfile,
};