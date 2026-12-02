import express from "express";
import * as medicineController from "../controllers/medicineController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// WBS 4.1.1 – Medicine Inventory Management
// Only authenticated pharmacists may manage medicine inventory.
router.get(
    "/",
    requireAuth,
    requireRole("pharmacist"),
    medicineController.fetchAllMedicines
);
router.post(
    "/",
    requireAuth,
    requireRole("pharmacist"),
    medicineController.createMedicine
);
router.put(
    "/:id",
    requireAuth,
    requireRole("pharmacist"),
    medicineController.editMedicine
);
router.patch(
    "/:id/quantity",
    requireAuth,
    requireRole("pharmacist"),
    medicineController.editQuantity
);
router.delete(
    "/:id",
    requireAuth,
    requireRole("pharmacist"),
    medicineController.deleteMedicine
);

export default router;