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

const updateCategory = async (
  id: string,
  input: { name?: string; isActive?: boolean },
) => {
  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!category) {
    throw new AppError(404, "Category not found");
  }

  const name = input.name?.trim();
  const slug = name ? slugify(name) : undefined;

  if (name || slug) {
    const duplicate = await prisma.category.findFirst({
      where: {
        id: { not: id },
        OR: [...(name ? [{ name }] : []), ...(slug ? [{ slug }] : [])],
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new AppError(409, "Category name already exists", {
        name: "Another category already uses this name or slug",
      });
    }
  }

  return prisma.category.update({
    where: { id },
    data: { name, slug, isActive: input.isActive },
    select: { id: true, name: true, slug: true, isActive: true },
  });
};

export const categoryService = {
  createCategory,
  listCategories,
  updateCategory
};