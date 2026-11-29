
import express from "express";

import {
    getMedicineReceipt
} from "../controllers/prescriptionController.js";

const router = express.Router();

// GET MEDICINE RECEIPT
router.get("/:patientId/receipt", getMedicineReceipt);

export default router;
