import { Router } from "express";
import { customerController } from "./customer.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

router.use(authenticate, authorize("CUSTOMER"));

router.put("/profile", customerController.updateProfile);

export const customerRoutes = router;