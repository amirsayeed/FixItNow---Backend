import "./types/express.js";
import express from "express";
import { notFound } from "./middlewares/notFound.js";
import { globalErrorHandler } from "./middlewares/globalErrorHandler.js";
import { authRoutes } from "./modules/auth/auth.route.js";
import { technicianRoutes } from "./modules/technician/technician.route.js";
import { adminCategoryRoutes } from "./modules/category/category.route.js";
import { publicRoutes } from "./modules/public/public.route.js";
import { bookingRoutes } from "./modules/booking/booking.route.js";
import { reviewRoutes } from "./modules/review/review.route.js";
import { adminRoutes } from "./modules/admin/admin.route.js";
import { customerRoutes } from "./modules/customer/customer.route.js";
import { paymentRoutes } from "./modules/payment/payment.route.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({ success: true, message: "FixItNow API is running" });
});

// Public
app.use("/api", publicRoutes);

// Authentication
app.use("/api/auth", authRoutes);

// Customer
app.use("/api/customer", customerRoutes);

// Technician 
app.use("/api/technician", technicianRoutes);

// Admin
app.use("/api/admin", adminRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);

// Booking & Review
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);

// Payment
app.use("/api/payments", paymentRoutes);

app.use(notFound);
app.use(globalErrorHandler);

export default app;