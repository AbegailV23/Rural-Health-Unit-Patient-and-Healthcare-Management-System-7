
import {
    generateMedicineReceipt,
    fetchReceiptPatients,
    fetchSavedDigitalReceipt,
    createDigitalMedicineReceipt
} from "../services/prescriptionService.js";

// GET MEDICINE RECEIPT
export const getMedicineReceipt = async (req, res) => {

    try {

        const patientId = req.params.patientId;

        const result = await generateMedicineReceipt(patientId);

        res.status(200).json(result);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Send the patients that the logged-in doctor can choose from.
export const getReceiptPatients = async (req, res) => {

    try {
        const result = await fetchReceiptPatients();

        res.status(200).json(result);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Reuse the existing detail service for the protected doctor preview route.
export const getPrescriptionPreview = async (req, res) => {

    try {
        const result = await generateMedicineReceipt(req.params.patientId);

        res.status(200).json(result);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// WBS 1.3.2 – Display Digital Medicine Receipt
// Send a saved receipt to the doctor. This does not generate a new receipt.
export const getSavedReceipt = async (req, res) => {

    try {
        const result = await fetchSavedDigitalReceipt(req.params.patientId);

        if (!result) {
            return res.status(404).json({
                message: "No generated receipt found for this patient."
            });
        }

        res.status(200).json(result);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Save a new receipt for the doctor taken from the session cookie.
export const generateDigitalReceipt = async (req, res) => {

    try {
        const result = await createDigitalMedicineReceipt(
            req.user.doctor_id,
            req.body || {}
        );

        res.status(201).json(result);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
};
