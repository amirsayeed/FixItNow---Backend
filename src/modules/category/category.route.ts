import { Router } from "express";
import { categoryController } from "./category.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

// Admin-only: create and list categories
router.use(authenticate, authorize("ADMIN"));

router.post("/", categoryController.createCategory);
router.get("/", categoryController.listCategories);
router.patch("/:id", categoryController.updateCategory);

export const adminCategoryRoutes = router;