
import {
    getPatientForReceipt,
    getPatientPrescriptions
} from "../models/prescriptionModel.js";

// GENERATE MEDICINE RECEIPT
export const generateMedicineReceipt = async (patientId) => {

    if (!patientId) {
        throw new Error("Patient ID is required.");
    }

    // Get patient information
    const patient = await getPatientForReceipt(patientId);

    if (!patient) {
        throw new Error("Patient not found.");
    }

    // Get prescribed medicines
    const prescriptions = await getPatientPrescriptions(patientId);

    if (prescriptions.length === 0) {
        throw new Error("No prescriptions found for this patient.");
    }

    // Prepare digital receipt information
    return {
        patient,
        prescriptions
    };
};
