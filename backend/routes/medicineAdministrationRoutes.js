import express from "express";
import * as medicineAdministrationController from "../controllers/medicineAdministrationController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// WBS 4.2.1 – Record Patient Medicine Administration
// Only authenticated pharmacists may load patients and save administration records.
router.get(
    "/patients",
    requireAuth,
    requireRole("pharmacist"),
    medicineAdministrationController.getPatients
);

router.post(
    "/",
    requireAuth,
    requireRole("pharmacist"),
    medicineAdministrationController.saveAdministration
);

export default router;