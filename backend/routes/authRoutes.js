// Login and Security Requirements - Authentication API routes
// Existing feature routes are not changed.

import express from "express";
import * as authController from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", authController.registerPatient);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireAuth, authController.getCurrentUser);

export default router;
