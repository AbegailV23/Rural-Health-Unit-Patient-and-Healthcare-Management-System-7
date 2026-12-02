import * as medicineAdministrationModel from "../models/medicineAdministrationModel.js";
import { fetchPatientsForSelection } from "./medicalRecordService.js";
import { checkPatient } from "../models/medicalRecordModel.js";
import pool from "../config/db.js";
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

function getFilterText(value, message) {
    if (value === undefined || value === null) {
        return "";
    }

    if (typeof value !== "string") {
        throw new ValidationError(message, 400);
    }

    return value.trim();
}

function getFilterDate(value) {
    const text = getFilterText(value, "Invalid administration date filter.");

    if (!text) {
        return "";
    }

    const parts = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!parts) {
        throw new ValidationError("Invalid administration date filter.", 400);
    }

    const year = Number(parts[1]);
    const month = Number(parts[2]);
    const day = Number(parts[3]);

    if (!isValidCalendarDate(year, month, day)) {
        throw new ValidationError("Invalid administration date filter.", 400);
    }

    return text;
}

// WBS 4.2.2 – Retrieve and display medicine administration records.
export async function fetchRecords(filters = {}) {
    return await medicineAdministrationModel.fetchAdministrationRecords({
        patient_name: getFilterText(filters.patient_name, "Invalid patient filter."),
        medicine_name: getFilterText(filters.medicine_name, "Invalid medicine filter."),
        administration_date: getFilterDate(filters.administration_date)
    });
}

// WBS 4.2.1 + WBS 4.2.2 – Save the record and deduct stock in one transaction.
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

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const medicineRows = await medicineAdministrationModel.findMedicineForUpdate(
            medicineId,
            connection
        );

        if (!medicineRows || medicineRows.length === 0) {
            throw new ValidationError("Medicine not found.", 404);
        }

        const availableQuantity = Number(medicineRows[0].quantity);

        if (availableQuantity < quantity) {
            throw new ValidationError(
                `Insufficient stock. Available quantity: ${availableQuantity}.`,
                400
            );
        }

        const recordResult = await medicineAdministrationModel.insertMedicineAdministration({
            patient_id: patientId,
            medicine_id: medicineId,
            quantity,
            administration_date: administrationDate,
            administered_by: pharmacistId,
            notes,
            stock_deducted: 1
        }, connection);

        const deducted = await medicineAdministrationModel.deductMedicineQuantity(
            medicineId,
            quantity,
            connection
        );

        if (deducted !== 1) {
            throw new ValidationError(
                `Insufficient stock. Available quantity: ${availableQuantity}.`,
                400
            );
        }

        await connection.commit();

        return {
            id: recordResult[0].insertId,
            remaining_quantity: availableQuantity - quantity
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

// WBS 4.2.2 – Applies only records that have not changed stock yet.
// Every record marked stock_deducted = 1 is skipped, so reconciliation is idempotent.
export async function reconcilePendingStockDeductions() {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const pendingRows =
            await medicineAdministrationModel.findUndeductedAdministrations(connection);

        if (pendingRows.length === 0) {
            await connection.commit();

            return {
                processedRecords: 0,
                medicines: []
            };
        }

        // Group pending quantities by medicine so each medicine is locked once.
        const groups = new Map();

        pendingRows.forEach((row) => {
            const medicineId = Number(row.medicine_id);

            if (!groups.has(medicineId)) {
                groups.set(medicineId, {
                    medicineId,
                    quantity: 0,
                    recordIds: []
                });
            }

            const group = groups.get(medicineId);
            group.quantity += Number(row.quantity);
            group.recordIds.push(Number(row.id));
        });

        const medicineIds = Array.from(groups.keys()).sort((a, b) => a - b);
        const checked = [];

        for (const medicineId of medicineIds) {
            const group = groups.get(medicineId);
            const medicineRows =
                await medicineAdministrationModel.findMedicineForUpdate(
                    medicineId,
                    connection
                );

            if (!medicineRows || medicineRows.length === 0) {
                throw new ValidationError("Medicine not found.", 404);
            }

            const availableQuantity = Number(medicineRows[0].quantity);

            if (availableQuantity < group.quantity) {
                throw new ValidationError(
                    `Insufficient stock for medicine ${medicineId}. Available quantity: ${availableQuantity}.`,
                    400
                );
            }

            checked.push({
                group,
                availableQuantity
            });
        }

        const updated = [];

        for (const item of checked) {
            const { group, availableQuantity } = item;
            const deducted =
                await medicineAdministrationModel.deductMedicineQuantity(
                    group.medicineId,
                    group.quantity,
                    connection
                );

            if (deducted !== 1) {
                throw new ValidationError(
                    `Insufficient stock for medicine ${group.medicineId}. Available quantity: ${availableQuantity}.`,
                    400
                );
            }

            const marked =
                await medicineAdministrationModel.markAdministrationsDeducted(
                    group.recordIds,
                    connection
                );

            if (marked !== group.recordIds.length) {
                throw new Error(
                    "A pending administration record changed during reconciliation."
                );
            }

            updated.push({
                medicineId: group.medicineId,
                deductedQuantity: group.quantity,
                recordIds: group.recordIds,
                previousQuantity: availableQuantity,
                newQuantity: availableQuantity - group.quantity
            });
        }

        await connection.commit();

        return {
            processedRecords: pendingRows.length,
            medicines: updated
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}