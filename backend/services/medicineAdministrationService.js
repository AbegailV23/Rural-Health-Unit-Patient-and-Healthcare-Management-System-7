import * as medicineAdministrationModel from "../models/medicineAdministrationModel.js";
import { fetchPatientsForSelection } from "./medicalRecordService.js";
import { checkPatient } from "../models/medicalRecordModel.js";
import { findMedicineById } from "../models/medicineModel.js";
import ValidationError from "../utils/ValidationError.js";

// WBS 4.2.1 – Record Patient Medicine Administration
// Reuses the existing patient selection data without changing the nurse route.
export async function fetchPatients() {
    return await fetchPatientsForSelection();
}

function getPositiveInteger(value, message) {
    if (
        value === undefined ||
        value === null ||
        (typeof value !== "number" && typeof value !== "string")
    ) {
        throw new ValidationError(message, 400);
    }

    const text = String(value).trim();

    if (!/^\d+$/.test(text)) {
        throw new ValidationError(message, 400);
    }

    const number = Number(text);

    if (!Number.isSafeInteger(number) || number <= 0) {
        throw new ValidationError(message, 400);
    }

    return number;
}

function isValidCalendarDate(year, month, day) {
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

function getAdministrationDate(value) {
    if (typeof value !== "string") {
        throw new ValidationError("Please select a valid administration date.", 400);
    }

    const text = value.trim();

    const dateOnly = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (dateOnly) {
        const year = Number(dateOnly[1]);
        const month = Number(dateOnly[2]);
        const day = Number(dateOnly[3]);

        if (!isValidCalendarDate(year, month, day)) {
            throw new ValidationError("Please select a valid administration date.", 400);
        }

        return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]} 00:00:00`;
    }

    const dateTime = text.match(
        /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/
    );

    if (dateTime) {
        const year = Number(dateTime[1]);
        const month = Number(dateTime[2]);
        const day = Number(dateTime[3]);
        const hour = Number(dateTime[4]);
        const minute = Number(dateTime[5]);
        const second = dateTime[6] === undefined ? 0 : Number(dateTime[6]);

        if (
            !isValidCalendarDate(year, month, day) ||
            hour < 0 || hour > 23 ||
            minute < 0 || minute > 59 ||
            second < 0 || second > 59
        ) {
            throw new ValidationError("Please select a valid administration date.", 400);
        }

        return `${dateTime[1]}-${dateTime[2]}-${dateTime[3]} ${dateTime[4]}:${dateTime[5]}:${String(second).padStart(2, "0")}`;
    }

    throw new ValidationError("Please select a valid administration date.", 400);
}

function getNotes(value) {
    if (value === undefined || value === null) {
        return "";
    }

    if (typeof value !== "string") {
        throw new ValidationError("Notes must be text.", 400);
    }

    const notes = value.trim();

    if (notes.length > 500) {
        throw new ValidationError("Notes are too long.", 400);
    }

    return notes;
}

// WBS 4.2.1 – Record Patient Medicine Administration
export async function recordMedicineAdministration(data, administeredBy) {
    const patientId = getPositiveInteger(data.patient_id, "Please select a valid patient.");
    const medicineId = getPositiveInteger(data.medicine_id, "Please select a valid medicine.");
    const quantity = getPositiveInteger(
        data.quantity,
        "Quantity must be a positive whole number."
    );
    const administrationDate = getAdministrationDate(data.administration_date);
    const pharmacistId = getPositiveInteger(
        administeredBy,
        "Authenticated pharmacist not found."
    );
    const notes = getNotes(data.notes);

    const patientExists = await checkPatient(patientId);

    if (!patientExists) {
        throw new ValidationError("Patient not found.", 404);
    }

    const medicine = await findMedicineById(medicineId);

    if (!medicine || medicine.length === 0) {
        throw new ValidationError("Medicine not found.", 404);
    }

    return await medicineAdministrationModel.insertMedicineAdministration({
        patient_id: patientId,
        medicine_id: medicineId,
        quantity,
        administration_date: administrationDate,
        administered_by: pharmacistId,
        notes
    });
}