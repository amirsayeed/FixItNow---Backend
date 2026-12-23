import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";

interface CreateBookingInput {
  serviceId: string;
  availabilityId: string;
  address: string;
}

const cancellableStatuses = ["REQUESTED", "ACCEPTED", "PAID"];

const createBooking = async (customerId: string, input: CreateBookingInput) => {
  const service = await prisma.service.findUnique({
    where: { id: input.serviceId },
    select: { technicianId: true, category: { select: { isActive: true } } },
  });

  if (!service || !service.category.isActive) {
    throw new AppError(404, "Service not found");
  }

  const slot = await prisma.availability.findUnique({
    where: { id: input.availabilityId },
    select: { technicianId: true, startTime: true, isBooked: true },
  });

  if (!slot) {
    throw new AppError(404, "Availability slot not found");
  }

  if (slot.technicianId !== service.technicianId) {
    throw new AppError(400, "Slot does not belong to this service's technician", {
      availabilityId: "Choose a slot from the same technician",
    });
  }

  if (slot.startTime <= new Date()) {
    throw new AppError(400, "This slot has already started");
  }

  if (slot.isBooked) {
    throw new AppError(409, "This slot is already booked");
  }

  // Mark the slot and create the booking together. The updateMany
  // condition ensures only one request can claim the slot.
  return prisma.$transaction(async (tx) => {
    const claimed = await tx.availability.updateMany({
      where: { id: input.availabilityId, isBooked: false },
      data: { isBooked: true },
    });

    if (claimed.count === 0) {
      throw new AppError(409, "This slot is already booked");
    }

    return tx.booking.create({
      data: {
        customerId,
        technicianId: service.technicianId,
        serviceId: input.serviceId,
        availabilityId: input.availabilityId,
        address: input.address.trim(),
      },
      select: {
        id: true,
        status: true,
        address: true,
        serviceId: true,
        technicianId: true,
        availabilityId: true,
        createdAt: true,
      },
    });
  });
};

const listBookings = async (customerId: string) => {
  return prisma.booking.findMany({
    where: { customerId },
    select: {
      id: true,
      status: true,
      address: true,
      createdAt: true,
      service: { select: { id: true, title: true, price: true } },
      technician: { select: { id: true, user: { select: { name: true } } } },
      availability: { select: { startTime: true, endTime: true } },
    },
    orderBy: { createdAt: "desc" },
  });
};

const getBooking = async (customerId: string, bookingId: string) => {
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, customerId },
    select: {
      id: true,
      status: true,
      address: true,
      createdAt: true,
      service: { select: { id: true, title: true, price: true } },
      technician: { select: { id: true, user: { select: { name: true } } } },
      availability: { select: { startTime: true, endTime: true } },
    },
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  return booking;
};

const cancelBooking = async (customerId: string, bookingId: string) => {
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, customerId },
    select: { id: true, status: true, availabilityId: true },
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (!cancellableStatuses.includes(booking.status)) {
    throw new AppError(400, `Booking cannot be cancelled once it is ${booking.status}`);
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: { status: "CANCELLED", cancelledAt: new Date() },
      select: { id: true, status: true, cancelledAt: true },
    });

    // Free the slot so another customer can book it
    await tx.availability.update({
      where: { id: booking.availabilityId },
      data: { isBooked: false },
    });

    return updated;
  });
};

export const bookingService = {
  createBooking,
  listBookings,
  getBooking,
  cancelBooking,
};