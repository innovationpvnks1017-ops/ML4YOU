import express from "express";

import User from "../models/User.js";
import TrainingLog from "../models/TrainingLog.js";
import { authorizeRoles } from "../utils/roleUtils.js";

const router = express.Router();

// GET /api/admin/users - get all users (Admin, SuperAdmin)
router.get("/users", authorizeRoles("Admin", "SuperAdmin"), async (req, res, next) => {
  try {
    const users = await User.find().select("-passwordHash").lean();
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/users/:id/role - update user role (SuperAdmin only)
router.put("/users/:id/role", authorizeRoles("SuperAdmin"), async (req, res, next) => {
  try {
    const userId = req.params.id;
    const { role } = req.body;

    if (!["Normal", "Admin", "SuperAdmin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    if (req.user.id === userId && role !== "SuperAdmin") {
      return res.status(400).json({ message: "SuperAdmin cannot downgrade self" });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.role = role;
    await user.save();
    res.json({ message: "User role updated", user: { id: user._id.toString(), role: user.role } });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/logs - all training logs (Admin, SuperAdmin)
router.get("/logs", authorizeRoles("Admin", "SuperAdmin"), async (req, res, next) => {
  try {
    const logs = await TrainingLog.find().sort({ timestamp: -1 }).lean();
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/users/:id - delete user (SuperAdmin only)
router.delete("/users/:id", authorizeRoles("SuperAdmin"), async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (req.user.id === userId) {
      return res.status(400).json({ message: "SuperAdmin cannot delete self" });
    }
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
