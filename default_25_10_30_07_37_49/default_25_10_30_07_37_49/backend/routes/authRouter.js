import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";

import User from "../models/User.js";

const router = express.Router();

router.post(
  "/signup",
  [
    body("username").isLength({ min: 3, max: 30 }).trim().escape(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const { username, email, password } = req.body;

      const existingUser = await User.findOne({ $or: [{ email }, { username }] });
      if (existingUser) {
        return res.status(409).json({ message: "Username or email already in use" });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const user = new User({ username, email, passwordHash });
      await user.save();

      res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").exists(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const payload = { id: user._id.toString(), role: user.role };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "8h" });

      res.json({ token, user: { id: user._id.toString(), username: user.username, email: user.email, role: user.role } });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
