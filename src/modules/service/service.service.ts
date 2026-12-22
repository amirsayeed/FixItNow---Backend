import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";
import type { CreateServiceInput } from "./service.interface.js";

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

export const serviceService = {
  createService,
  listOwnServices,
};