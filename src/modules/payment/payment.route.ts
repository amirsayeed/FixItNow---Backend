import { Router } from "express";
import { paymentController } from "./payment.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

router.post("/create", authenticate, authorize("CUSTOMER"), paymentController.createPayment);
router.post("/success", paymentController.success);
router.post("/fail", paymentController.fail);
router.post("/cancel", paymentController.cancel);
router.post("/ipn", paymentController.ipn);

export const paymentRoutes = router;