import { Router } from "express";
import { publicController } from "./public.controller.js";

const router = Router();

router.get("/categories", publicController.getCategories);
router.get("/services", publicController.getServices);
router.get("/technicians", publicController.getTechnicians);
router.get("/technicians/:id", publicController.getTechnicianById);

export const publicRoutes = router;