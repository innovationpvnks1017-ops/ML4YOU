import express from "express";
import { body, validationResult } from "express-validator";

import User from "../models/User.js";
import { authorizeRoles, isSelfOrAdmin } from "../utils/roleUtils.js";

const router = express.Router();

// GET /api/users/:id - get user profile (self or admin)
router.get("/:id", isSelfOrAdmin, async (req, res, next) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/:id - update user info (self or admin)
router.put(
  "/:id",
  isSelfOrAdmin,
  [
    body("username").optional().isLength({ min: 3, max: 30 }).trim().escape(),
    body("email").optional().isEmail().normalizeEmail(),
    body("password").optional().isLength({ min: 6 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const userId = req.params.id;
      const updateData = {};

      if (req.body.username) updateData.username = req.body.username;
      if (req.body.email) updateData.email = req.body.email;

      if (req.body.password) {
        const bcrypt = await import("bcrypt");
        updateData.passwordHash = await bcrypt.hash(req.body.password, 12);
      }

      const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
        new: true,
        runValidators: true,
        context: "query"
      }).select("-passwordHash");

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(updatedUser);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/users/:id - delete user (SuperAdmin only)
router.delete("/:id", authorizeRoles("SuperAdmin"), async (req, res, next) => {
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
