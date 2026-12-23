import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

// Customer-only: every booking route here is for customers
router.use(authenticate, authorize("CUSTOMER"));

router.post("/", bookingController.createBooking);
router.get("/", bookingController.listBookings);
router.get("/:id", bookingController.getBooking);
router.patch("/:id/cancel", bookingController.cancelBooking);

export const bookingRoutes = router;