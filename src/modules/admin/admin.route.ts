import { Router } from "express";
import { adminController } from "./admin.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

// Every admin route requires an admin token
router.use(authenticate, authorize("ADMIN"));

router.get("/users", adminController.listUsers);
router.patch("/users/:id", adminController.updateUserStatus);
router.get("/bookings", adminController.listAllBookings);

export const adminRoutes = router;