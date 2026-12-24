import { Router } from "express";
import { technicianController } from "./technician.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { serviceController } from "../service/service.controller.js";
import { availabilityController } from "../availability/availability.controller.js";

const router = Router();

// Every route in this file is technician-only
router.use(authenticate, authorize("TECHNICIAN"));

router.put("/profile", technicianController.updateProfile);

router.post("/services", serviceController.createService);
router.get("/services", serviceController.listOwnServices);
router.patch("/services/:id", serviceController.updateService);
router.delete("/services/:id", serviceController.deleteService);

router.post("/availability", availabilityController.createSlot);
router.get("/availability", availabilityController.listOwnSlots);

router.get("/bookings", technicianController.listBookings);
router.patch("/bookings/:id", technicianController.updateBookingStatus);

export const technicianRoutes = router;