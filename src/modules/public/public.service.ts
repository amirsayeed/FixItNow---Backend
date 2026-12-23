import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";

export interface ServiceFilters {
  categoryId?: string;
  location?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}

export interface TechnicianFilters {
  location?: string;
  search?: string;
  minRating?: number;
}

const contains = (value?: string) =>
  value ? { contains: value, mode: "insensitive" as const } : undefined;

const listActiveCategories = async () => {
  return prisma.category.findMany({
    where: { isActive: true },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
};

const listServices = async (filters: ServiceFilters) => {
  return prisma.service.findMany({
    where: {
      categoryId: filters.categoryId,
      title: contains(filters.search),
      price: { gte: filters.minPrice, lte: filters.maxPrice },
      category: { isActive: true },
      technician: {
        location: contains(filters.location),
        averageRating: filters.minRating !== undefined ? { gte: filters.minRating } : undefined,
        user: { status: "ACTIVE" },
      },
    },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      category: { select: { id: true, name: true, slug: true } },
      technician: {
        select: {
          id: true,
          location: true,
          averageRating: true,
          user: { select: { name: true } },
        },
      },
    },
    orderBy: { price: "asc" },
  });
};

const listTechnicians = async (filters: TechnicianFilters) => {
  return prisma.technicianProfile.findMany({
    where: {
      location: contains(filters.location),
      averageRating: filters.minRating !== undefined ? { gte: filters.minRating } : undefined,
      user: {
        status: "ACTIVE",
        name: contains(filters.search),
      },
    },
    select: {
      id: true,
      bio: true,
      experienceYears: true,
      location: true,
      averageRating: true,
      user: { select: { name: true } },
    },
    orderBy: { averageRating: "desc" },
  });
};

const getTechnicianById = async (id: string) => {
  const technician = await prisma.technicianProfile.findFirst({
    where: { id, user: { status: "ACTIVE" } },
    select: {
      id: true,
      bio: true,
      experienceYears: true,
      location: true,
      averageRating: true,
      user: { select: { name: true } },
      services: {
        where: { category: { isActive: true } },
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
          category: { select: { id: true, name: true, slug: true } },
        },
      },
      reviews: {
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          customer: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!technician) {
    throw new AppError(404, "Technician not found");
  }

  return technician;
};

export const publicService = {
  listActiveCategories,
  listServices,
  listTechnicians,
  getTechnicianById,
};