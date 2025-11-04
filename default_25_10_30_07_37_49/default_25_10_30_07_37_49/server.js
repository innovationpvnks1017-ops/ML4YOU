import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";

import { connectDB } from "./backend/config/db.js";
import authRouter from "./backend/routes/authRouter.js";
import userRouter from "./backend/routes/userRouter.js";
import datasetRouter from "./backend/routes/datasetRouter.js";
import trainingRouter from "./backend/routes/trainingRouter.js";
import adminRouter from "./backend/routes/adminRouter.js";
import { verifyToken } from "./backend/middleware/authMiddleware.js";
import { errorHandler } from "./backend/middleware/errorMiddleware.js";

dotenv.config();

const app = express();

connectDB();

app.use(cors({
  origin: process.env.FRONTEND_URL || "*",
  credentials: true
}));

app.use(express.json({ limit: "10mb" })); // large enough for JSON payloads

// Routes
app.use("/api/auth", authRouter);
app.use("/api/users", verifyToken, userRouter);
app.use("/api/datasets", verifyToken, datasetRouter);
app.use("/api/training", verifyToken, trainingRouter);
app.use("/api/admin", verifyToken, adminRouter);

// Serve frontend build in production
if (process.env.NODE_ENV === "production") {
  const __dirname = path.resolve();
  app.use(express.static(path.join(__dirname, "frontend/build")));
  app.get("*", (req, res) =>
    res.sendFile(path.join(__dirname, "frontend/build", "index.html"))
  );
}

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
