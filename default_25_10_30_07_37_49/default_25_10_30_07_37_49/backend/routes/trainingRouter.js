import express from "express";
import path from "path";
import { spawn } from "child_process";
import TrainingLog from "../models/TrainingLog.js";
import Dataset from "../models/Dataset.js";

const router = express.Router();

const pythonPath = process.env.PYTHON_PATH || "python3";
const datasetStoragePath = process.env.DATASET_STORAGE_PATH || "./uploads/datasets";

// POST /api/training/start - start training process
router.post("/start", async (req, res, next) => {
  try {
    const { datasetId, modelName, learningType } = req.body;

    if (!datasetId || !modelName || !learningType) {
      return res.status(400).json({ message: "datasetId, modelName, and learningType are required" });
    }

    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
      return res.status(404).json({ message: "Dataset not found" });
    }
    if (dataset.userId.toString() !== req.user.id && req.user.role !== "Admin" && req.user.role !== "SuperAdmin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const datasetPath = path.resolve(datasetStoragePath, dataset.filename);

    // SSE Setup
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive"
    });

    const args = [path.resolve("backend/python/train_model.py"), datasetPath, modelName, learningType];
    const pythonProcess = spawn(pythonPath, args);

    pythonProcess.stdout.setEncoding("utf8");
    pythonProcess.stderr.setEncoding("utf8");

    pythonProcess.stdout.on("data", async (data) => {
      // Python script sends JSON lines
      const lines = data.split(/\r?\n/).filter(Boolean);
      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);
          // Send SSE event
          res.write(`data: ${JSON.stringify(parsed)}\n\n`);

          if (parsed.finalMetrics) {
            // Save training log to DB
            await TrainingLog.create({
              userId: req.user.id,
              datasetId,
              modelName,
              learningType,
              metrics: parsed.finalMetrics
            });
          }
        } catch (err) {
          // Ignore JSON parse errors from incomplete lines
        }
      }
    });

    pythonProcess.stderr.on("data", (data) => {
      res.write(`event: error\ndata: ${data}\n\n`);
    });

    pythonProcess.on("close", (code) => {
      res.write(`event: end\ndata: ${code}\n\n`);
      res.end();
    });

    req.on("close", () => {
      pythonProcess.kill();
    });

  } catch (err) {
    next(err);
  }
});

// GET /api/training/logs/:userId - get training logs for user
router.get("/logs/:userId", async (req, res, next) => {
  try {
    const userId = req.params.userId;
    if (req.user.id !== userId && req.user.role !== "Admin" && req.user.role !== "SuperAdmin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const logs = await TrainingLog.find({ userId }).sort({ timestamp: -1 }).lean();
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

export default router;
