import express from "express";
import * as medicalRecordController from "../controllers/medicalRecordController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// WBS 2.1.1 – Record Patient Medical Information
// GET ALL PATIENTS
router.get(
    "/patients",
    requireAuth,
    requireRole("nurse"),
    medicalRecordController.getPatientsForSelection
);

// ADD MEDICAL RECORD
router.post(
    "/add",
    requireAuth,
    requireRole("nurse"),
    medicalRecordController.addRecord
);

// UPDATE MEDICAL RECORD
router.put(
    "/update/:id",
    requireAuth,
    requireRole("nurse"),
    medicalRecordController.updateRecord
);

// GET ALL MEDICAL RECORDS
router.get(
    "/all",
    requireAuth,
    requireRole("nurse"),
    medicalRecordController.getAllRecords
);

// GET MEDICAL RECORDS BY PATIENT ID
router.get(
    "/patient/:patientId",
    requireAuth,
    requireRole("nurse"),
    medicalRecordController.getRecordsByPatient
);

// SEARCH PATIENTS
router.get(
    "/search",
    requireAuth,
    requireRole("nurse"),
    medicalRecordController.searchPatients
);

export default router;