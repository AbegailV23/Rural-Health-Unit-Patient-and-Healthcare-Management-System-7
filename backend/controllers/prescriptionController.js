
import {
    generateMedicineReceipt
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
