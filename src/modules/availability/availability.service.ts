import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";

const getProfileId = async (userId: string): Promise<string> => {
  const profile = await prisma.technicianProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    throw new AppError(404, "Technician profile not found");
  }

  return profile.id;
};

const createSlot = async (userId: string, startTime: Date, endTime: Date) => {
  const technicianId = await getProfileId(userId);

  // Two slots overlap when each one starts before the other ends
  const overlapping = await prisma.availability.findFirst({
    where: {
      technicianId,
      startTime: { lt: endTime },
      endTime: { gt: startTime },
    },
    select: { id: true },
  });

  if (overlapping) {
    throw new AppError(409, "This slot overlaps an existing slot");
  }

  return prisma.availability.create({
    data: { technicianId, startTime, endTime },
    select: { id: true, startTime: true, endTime: true, isBooked: true },
  });
};

const listOwnSlots = async (userId: string) => {
  const technicianId = await getProfileId(userId);

  return prisma.availability.findMany({
    where: { technicianId },
    select: { id: true, startTime: true, endTime: true, isBooked: true },
    orderBy: { startTime: "asc" },
  });
};

export const availabilityService = {
  createSlot,
  listOwnSlots,
};