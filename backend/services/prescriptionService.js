
import pool from "../config/db.js";
import ValidationError from "../utils/ValidationError.js";
import { getDoctorNameById } from "../models/doctorAvailability.js";

import {
    getPatientForReceipt,
    getPatientPrescriptions,
    getReceiptPatients,
    getSavedReceiptByPatientId,
    getSavedReceiptItems,
    receiptNumberExists,
    insertDigitalReceipt,
    insertDigitalReceiptItem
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

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Patients with prescriptions are loaded into the doctor's selection list.
export const fetchReceiptPatients = async () => {
    return await getReceiptPatients();
};

// WBS 1.3.2 – Display Digital Medicine Receipt
// Read a saved receipt from digital_receipts and digital_receipt_items.
export const fetchSavedDigitalReceipt = async (patientId) => {

    const savedPatientId = Number(patientId);

    if (
        !patientId ||
        !Number.isInteger(savedPatientId) ||
        savedPatientId <= 0
    ) {
        throw new ValidationError("Please enter a valid patient ID.", 400);
    }

    const receipt = await getSavedReceiptByPatientId(savedPatientId);

    if (!receipt) {
        return null;
    }

    const items = await getSavedReceiptItems(receipt.receipt_id);

    return {
        receipt_id: receipt.receipt_id,
        receipt_number: receipt.receipt_number,
        receipt_date: receipt.receipt_date,
        notes: receipt.notes,
        patient_id: receipt.patient_id,
        doctor_id: receipt.doctor_id,
        doctor_name: receipt.doctor_name,
        first_name: receipt.first_name,
        middle_name: receipt.middle_name,
        last_name: receipt.last_name,
        birth_date: receipt.birth_date,
        gender: receipt.gender,
        address: receipt.address,
        contact_number: receipt.contact_number,
        items: items
    };
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Build a readable receipt number. The unique check below prevents duplicates.
const makeReceiptNumber = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const randomPart = String(
        Math.floor(Math.random() * 1000000)
    ).padStart(6, "0");

    return "RX-" + year + month + day + "-" + randomPart;
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Try a few times so two doctors never save the same receipt number.
const createUniqueReceiptNumber = async (connection) => {

    for (let attempt = 0; attempt < 10; attempt++) {
        const receiptNumber = makeReceiptNumber();
        const exists = await receiptNumberExists(receiptNumber, connection);

        if (!exists) {
            return receiptNumber;
        }
    }

    throw new ValidationError(
        "Unable to create a unique receipt number. Please try again.",
        500
    );
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Validate the patient, doctor, and prescription details before saving.
const validateReceiptRequest = async (doctorId, data) => {

    const doctorAccountId = Number(doctorId);

    if (
        !doctorId ||
        !Number.isInteger(doctorAccountId) ||
        doctorAccountId <= 0
    ) {
        throw new ValidationError(
            "Doctor account is not linked to a doctor record.",
            400
        );
    }

    const doctor = await getDoctorNameById(doctorAccountId);

    if (!doctor) {
        throw new ValidationError("Doctor record not found.", 404);
    }

    const patientId = Number(data.patient_id);

    if (!data.patient_id || !Number.isInteger(patientId) || patientId <= 0) {
        throw new ValidationError("Please select a valid patient.", 400);
    }

    const notes = data.notes === undefined || data.notes === null
        ? ""
        : String(data.notes).trim();

    if (notes.length > 500) {
        throw new ValidationError("Notes are too long.", 400);
    }

    const patient = await getPatientForReceipt(patientId);

    if (!patient) {
        throw new ValidationError("Patient not found.", 404);
    }

    const prescriptions = await getPatientPrescriptions(patientId);

    if (prescriptions.length === 0) {
        throw new ValidationError(
            "No prescriptions found for this patient.",
            400
        );
    }

    prescriptions.forEach((item) => {

        if (!item.medicine_name || !String(item.medicine_name).trim()) {
            throw new ValidationError(
                "Prescribed medicine name is missing.",
                400
            );
        }

        if (!Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0) {
            throw new ValidationError(
                "Prescribed medicine quantity is invalid.",
                400
            );
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(item.prescription_date))) {
            throw new ValidationError(
                "Prescription date is invalid.",
                400
            );
        }

    });

    return {
        doctor,
        patient,
        prescriptions,
        notes
    };
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Save the receipt header and all medicine items in one transaction.
export const createDigitalMedicineReceipt = async (doctorId, data) => {

    const validated = await validateReceiptRequest(doctorId, data || {});
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const receiptNumber = await createUniqueReceiptNumber(connection);

        const headerResult = await insertDigitalReceipt({
            receipt_number: receiptNumber,
            patient_id: validated.patient.patient_id,
            doctor_id: Number(doctorId),
            notes: validated.notes
        }, connection);

        const receiptId = headerResult.insertId;

        for (const item of validated.prescriptions) {
            await insertDigitalReceiptItem({
                receipt_id: receiptId,
                prescription_id: item.prescription_id || null,
                medicine_name: String(item.medicine_name).trim(),
                quantity: Number(item.quantity),
                prescription_date: String(item.prescription_date).slice(0, 10)
            }, connection);
        }

        await connection.commit();

        return {
            message: "Digital medicine receipt generated successfully.",
            receipt_number: receiptNumber,
            receipt_id: receiptId,
            item_count: validated.prescriptions.length,
            doctor_name: validated.doctor.doctor_name,
            patient_name:
                validated.patient.first_name + " " +
                validated.patient.last_name
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};
