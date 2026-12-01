
import express from "express";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

import {
    getMedicineReceipt,
    getReceiptPatients,
    getPrescriptionPreview,
    getSavedReceipt,
    generateDigitalReceipt
} from "../controllers/prescriptionController.js";

const router = express.Router();

// WBS 1.3.1 – Generate Digital Medicine Receipt
// These doctor routes use the logged-in account from the session cookie.
// The legacy receipt preview route below is also doctor-only.

// GET PATIENTS FOR THE GENERATION FORM
router.get(
    "/doctor/patients",
    requireAuth,
    requireRole("doctor"),
    getReceiptPatients
);

// GET PRESCRIPTION DETAILS FOR THE DOCTOR GENERATION PREVIEW
router.get(
    "/doctor/patients/:patientId/prescriptions",
    requireAuth,
    requireRole("doctor"),
    getPrescriptionPreview
);

// WBS 1.3.2 – Display Digital Medicine Receipt
// GET A SAVED DIGITAL MEDICINE RECEIPT FOR THE DOCTOR
router.get(
    "/doctor/receipts/:patientId",
    requireAuth,
    requireRole("doctor"),
    getSavedReceipt
);

// GENERATE AND SAVE A DIGITAL MEDICINE RECEIPT
router.post(
    "/doctor/receipts/generate",
    requireAuth,
    requireRole("doctor"),
    generateDigitalReceipt
);

// GET MEDICINE RECEIPT — doctor-only legacy preview.
router.get(
    "/:patientId/receipt",
    requireAuth,
    requireRole("doctor"),
    getMedicineReceipt
);

export default router;
