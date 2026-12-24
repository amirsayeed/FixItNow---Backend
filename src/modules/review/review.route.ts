import { Router } from "express";
import { reviewController } from "./review.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

router.use(authenticate, authorize("CUSTOMER"));

router.post("/", reviewController.createReview);

export const reviewRoutes = router;