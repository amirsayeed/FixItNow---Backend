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

type BookingAction = "ACCEPTED" | "DECLINED" | "IN_PROGRESS" | "COMPLETED";

// Which status changes a technician can make from each current status
const allowedTransitions: Record<string, BookingAction[]> = {
  REQUESTED: ["ACCEPTED", "DECLINED"],
  ACCEPTED: [],
  PAID: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED"],
};

const getTechnicianId = async (userId: string): Promise<string> => {
  const profile = await prisma.technicianProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    throw new AppError(404, "Technician profile not found");
  }

  return profile.id;
};

const listBookings = async (userId: string) => {
  const technicianId = await getTechnicianId(userId);

  return prisma.booking.findMany({
    where: { technicianId },
    select: {
      id: true,
      status: true,
      address: true,
      createdAt: true,
      service: { select: { id: true, title: true, price: true } },
      customer: { select: { id: true, name: true } },
      availability: { select: { startTime: true, endTime: true } },
    },
    orderBy: { createdAt: "desc" },
  });
};

const updateBookingStatus = async (
  userId: string,
  bookingId: string,
  nextStatus: BookingAction,
) => {
  const technicianId = await getTechnicianId(userId);

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, technicianId },
    select: { id: true, status: true, availabilityId: true },
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  const allowed = allowedTransitions[booking.status] ?? [];

  if (!allowed.includes(nextStatus)) {
    throw new AppError(400, `Cannot change booking from ${booking.status} to ${nextStatus}`);
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: { status: nextStatus },
      select: { id: true, status: true, updatedAt: true },
    });

    // Declining frees the slot so another customer can book it
    if (nextStatus === "DECLINED") {
      await tx.availability.update({
        where: { id: booking.availabilityId },
        data: { isBooked: false },
      });
    }

    return updated;
  });
};

export const technicianService = {
  updateProfile,
  listBookings,
  updateBookingStatus,
};