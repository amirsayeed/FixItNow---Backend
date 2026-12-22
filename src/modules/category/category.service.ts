import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../errors/AppError.js";

const slugify = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createCategory = async (name: string) => {
  const trimmedName = name.trim();
  const slug = slugify(trimmedName);

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: trimmedName }, { slug }] },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "Category already exists", {
      name: "A category with this name or slug already exists",
    });
  }

  return prisma.category.create({
    data: { name: trimmedName, slug },
    select: { id: true, name: true, slug: true, isActive: true },
  });
};

const listCategories = async () => {
  return prisma.category.findMany({
    select: { id: true, name: true, slug: true, isActive: true },
    orderBy: { name: "asc" },
  });
};

export const categoryService = {
  createCategory,
  listCategories,
};