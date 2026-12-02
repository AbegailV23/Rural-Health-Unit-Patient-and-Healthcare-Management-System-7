import express from "express";
import * as medicineAdministrationController from "../controllers/medicineAdministrationController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// WBS 4.2.1 – Record Patient Medicine Administration
// WBS 4.2.2 – Retrieve and display medicine administration records.
// Only authenticated pharmacists may access any administration endpoint.
router.get(
    "/",
    requireAuth,
    requireRole("pharmacist"),
    medicineAdministrationController.getRecords
);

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