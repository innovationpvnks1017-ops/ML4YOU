import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";

import Dataset from "../models/Dataset.js";
import { parseCSVAndDetectFeatures } from "../utils/datasetUtils.js";
import { isAdminOrOwner } from "../utils/roleUtils.js";

const router = express.Router();

const datasetStoragePath = process.env.DATASET_STORAGE_PATH || "./uploads/datasets";

// Ensure datasetStoragePath directory exists
(async () => {
  try {
    await fs.mkdir(datasetStoragePath, { recursive: true });
  } catch (err) {
    console.error("Could not create dataset storage directory", err);
  }
})();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, datasetStoragePath);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${req.user.id}_${timestamp}_${safeName}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "text/csv" && !file.originalname.toLowerCase().endsWith(".csv")) {
      cb(new Error("Only CSV files are allowed"));
    } else {
      cb(null, true);
    }
  },
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB max
});

// POST /api/datasets/upload - upload CSV dataset
router.post("/upload", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "CSV file is required" });
    }
    const filePath = path.resolve(req.file.path);

    const { features, targetColumn, rowCount } = await parseCSVAndDetectFeatures(filePath);

    const dataset = new Dataset({
      userId: req.user.id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      features,
      targetColumn,
      rowCount
    });

    await dataset.save();

    res.status(201).json({
      message: "Dataset uploaded successfully",
      datasetId: dataset._id,
      features,
      targetColumn,
      rowCount
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/datasets/:userId - list datasets for user
router.get("/:userId", async (req, res, next) => {
  try {
    const userId = req.params.userId;
    if (req.user.id !== userId && req.user.role !== "Admin" && req.user.role !== "SuperAdmin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const datasets = await Dataset.find({ userId }).sort({ uploadDate: -1 }).lean();
    res.json(datasets);
  } catch (err) {
    next(err);
  }
});

// GET /api/datasets/metadata/:datasetId - get metadata by dataset ID
router.get("/metadata/:datasetId", async (req, res, next) => {
  try {
    const datasetId = req.params.datasetId;
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
      return res.status(404).json({ message: "Dataset not found" });
    }
    if (dataset.userId.toString() !== req.user.id && req.user.role !== "Admin" && req.user.role !== "SuperAdmin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    res.json(dataset);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/datasets/:datasetId - delete dataset (owner or admin)
router.delete("/:datasetId", async (req, res, next) => {
  try {
    const datasetId = req.params.datasetId;
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
      return res.status(404).json({ message: "Dataset not found" });
    }
    if (!isAdminOrOwner(req.user, dataset.userId.toString())) {
      return res.status(403).json({ message: "Forbidden" });
    }
    // Delete file
    try {
      await fs.unlink(path.resolve(datasetStoragePath, dataset.filename));
    } catch {
      // File may be missing, ignore error
    }
    await dataset.deleteOne();
    res.json({ message: "Dataset deleted successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
