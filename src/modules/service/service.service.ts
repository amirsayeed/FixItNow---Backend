import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";
import type { CreateServiceInput, UpdateServiceInput } from "./service.interface.js";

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

const createService = async (userId: string, input: CreateServiceInput) => {
  const technicianId = await getProfileId(userId);

  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
    select: { id: true, isActive: true },
  });

  if (!category || !category.isActive) {
    throw new AppError(404, "Category not found", {
      categoryId: "Category does not exist or is inactive",
    });
  }

  return prisma.service.create({
    data: {
      technicianId,
      categoryId: input.categoryId,
      title: input.title.trim(),
      description: input.description?.trim(),
      price: input.price,
    },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      categoryId: true,
    },
  });
};

const listOwnServices = async (userId: string) => {
  const technicianId = await getProfileId(userId);

  return prisma.service.findMany({
    where: { technicianId },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      category: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { title: "asc" },
  });
};

const getOwnedService = async (userId: string, serviceId: string) => {
  const technicianId = await getProfileId(userId);

  const service = await prisma.service.findFirst({
    where: { id: serviceId, technicianId },
    select: { id: true },
  });

  if (!service) {
    throw new AppError(404, "Service not found");
  }

  return service;
};

const updateService = async (userId: string, serviceId: string, input: UpdateServiceInput) => {
  await getOwnedService(userId, serviceId);

  if (input.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: input.categoryId },
      select: { isActive: true },
    });

    if (!category || !category.isActive) {
      throw new AppError(404, "Category not found", {
        categoryId: "Category does not exist or is inactive",
      });
    }
  }

  // Fields left undefined are ignored by Prisma, so only sent fields change
  return prisma.service.update({
    where: { id: serviceId },
    data: {
      categoryId: input.categoryId,
      title: input.title?.trim(),
      description: input.description?.trim(),
      price: input.price,
    },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      categoryId: true,
    },
  });
};

const deleteService = async (userId: string, serviceId: string) => {
  await getOwnedService(userId, serviceId);

  const bookingCount = await prisma.booking.count({
    where: { serviceId },
  });

  if (bookingCount > 0) {
    throw new AppError(409, "Service has bookings and cannot be deleted", {
      serviceId: "Services with existing bookings cannot be removed",
    });
  }

  await prisma.service.delete({
    where: { id: serviceId },
  });
};

export const serviceService = {
  createService,
  listOwnServices,
  updateService,
  deleteService,
};