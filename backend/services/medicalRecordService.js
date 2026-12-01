import * as medicalRecordModel from "../models/medicalRecordModel.js";

// WBS 2.1.1 – Record Patient Medical Information
// Validation errors are sent back to the controller as HTTP 400.
const createValidationError = (message) => {
    const error = new Error(message);
    error.status = 400;
    return error;
};

// WBS 2.1.1 – Record Patient Medical Information
// Loads all existing patients for the nurse recording form.
export const fetchPatientsForSelection = async () => {
    return await medicalRecordModel.getAllPatientsForSelection();
};

// Kunin lahat ng records
export const fetchAllRecords = async () => {
    return await medicalRecordModel.getAllMedicalRecords();
};

// Kunin ang records ng isang patient
export const fetchRecordsByPatient = async (patientId) => {
    if (!patientId || isNaN(patientId)) {
        throw new Error("Invalid patient ID");
    }

    return await medicalRecordModel.getRecordsByPatient(patientId);
};

// WBS 2.1.1 – Record Patient Medical Information
// Checks the required text fields before anything is written to the database.
const getRequiredText = (value, label) => {
    if (typeof value !== "string" || !value.trim()) {
        throw createValidationError(label + " is required.");
    }

    return value.trim();
};

// WBS 2.1.1 – Record Patient Medical Information
// Checks the numeric fields and returns a clean number for the database.
const getRequiredNumber = (value, label) => {
    if (value === "" || value === null || value === undefined) {
        throw createValidationError(label + " is required.");
    }

    const number = Number(value);

    if (!Number.isFinite(number) || number <= 0) {
        throw createValidationError(label + " must be a valid number greater than 0.");
    }

    return number;
};

// WBS 2.1.1 – Record Patient Medical Information
// Checks the visit date format before saving the record.
const getValidVisitDate = (value) => {
    const visitDate = getRequiredText(value, "Visit date");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
        throw createValidationError("Visit date must be in YYYY-MM-DD format.");
    }

    const parsedDate = new Date(visitDate + "T00:00:00");

    if (Number.isNaN(parsedDate.getTime())) {
        throw createValidationError("Visit date is invalid.");
    }

    const year = Number(visitDate.slice(0, 4));
    const month = Number(visitDate.slice(5, 7));
    const day = Number(visitDate.slice(8, 10));

    if (
        parsedDate.getFullYear() !== year ||
        parsedDate.getMonth() + 1 !== month ||
        parsedDate.getDate() !== day
    ) {
        throw createValidationError("Visit date is invalid.");
    }

    return visitDate;
};

// WBS 2.1.1 – Record Patient Medical Information
// Validates the medical fields used by both add and update.
const getValidatedRecordData = (data, includePatientId) => {
    const recordData = {};

    if (includePatientId) {
        const patientId = Number(data.patient_id);

        if (!Number.isInteger(patientId) || patientId <= 0) {
            throw createValidationError("Please select an existing patient.");
        }

        recordData.patient_id = patientId;
    }

    recordData.visit_date = getValidVisitDate(data.visit_date);

    const bloodPressure = getRequiredText(data.blood_pressure, "Blood pressure");

    if (!/^\d{2,3}\/\d{2,3}$/.test(bloodPressure)) {
        throw createValidationError(
            "Blood pressure must be in XXX/YY format, for example 120/80."
        );
    }

    recordData.blood_pressure = bloodPressure;

    const temperature = getRequiredNumber(data.temperature, "Temperature");

    if (temperature > 45) {
        throw createValidationError("Temperature must be 45°C or below.");
    }

    recordData.temperature = temperature;

    const weight = getRequiredNumber(data.weight, "Weight");

    if (weight > 500) {
        throw createValidationError("Weight must be 500 kg or below.");
    }

    recordData.weight = weight;

    const height = getRequiredNumber(data.height, "Height");

    if (height > 300) {
        throw createValidationError("Height must be 300 cm or below.");
    }

    recordData.height = height;
    recordData.symptoms = getRequiredText(data.symptoms, "Symptoms");
    recordData.diagnosis = getRequiredText(data.diagnosis, "Diagnosis");
    recordData.treatment = getRequiredText(data.treatment, "Treatment");
    recordData.notes =
        data.notes === undefined || data.notes === null
            ? ""
            : String(data.notes).trim();

    return recordData;
};

// WBS 2.1.1 – Record Patient Medical Information
// Validates patient, vital signs, and medical notes before saving.
export const addMedicalRecord = async (data) => {
    const recordData = getValidatedRecordData(data, true);

    const patientExists = await medicalRecordModel.checkPatient(recordData.patient_id);

    if (!patientExists) {
        throw createValidationError("Patient not found.");
    }

    // I-save ang record
    return await medicalRecordModel.createMedicalRecord(recordData);
};

// I-update ang medical record
export const editMedicalRecord = async (id, data) => {
    // Check kung may record ID
    if (!id || isNaN(id)) {
        throw new Error("Invalid record ID");
    }

    // WBS 2.1.1 – Record Patient Medical Information
    // Validate the updated details before anything is written to the database.
    const recordData = getValidatedRecordData(data, false);

    // I-update ang record
    const result = await medicalRecordModel.updateMedicalRecord(id, recordData);

    if (result === 0) {
        throw new Error("Medical record not found");
    }

    return "Medical record updated successfully";
};

// FUNCTION: Search patient
export const searchPatientRecords = async (keyword) => {
    if (!keyword || !keyword.trim()) {
        throw new Error("Please enter a patient name or ID.");
    }

    return await medicalRecordModel.searchPatients(keyword.trim());
};