import express from "express";
import { notFound } from "./middlewares/notFound.js";
import { globalErrorHandler } from "./middlewares/globalErrorHandler.js";
import { authRoutes } from "./modules/auth/auth.route.js";
import { technicianRoutes } from "./modules/technician/technician.route.js";
import { adminCategoryRoutes } from "./modules/category/category.route.js";
import { publicRoutes } from "./modules/public/public.route.js";
import { bookingRoutes } from "./modules/booking/booking.route.js";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "FixItNow API is running" });
});

// Authentication
app.use("/api/auth", authRoutes);
// Technician 
app.use("/api/technician", technicianRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api", publicRoutes);
app.use("/api/bookings", bookingRoutes);

app.use(notFound);
app.use(globalErrorHandler);

export default app;