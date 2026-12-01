
import pool from "../config/db.js";

// GET PATIENT INFORMATION
export const getPatientForReceipt = async (patientId) => {

    const sql = `
        SELECT
            patient_id,
            first_name,
            middle_name,
            last_name,
            birth_date,
            gender,
            address,
            contact_number
        FROM patient
        WHERE patient_id = ?
    `;

    const [result] = await pool.query(sql, [patientId]);

    return result[0];
};

// GET PATIENT PRESCRIPTIONS
export const getPatientPrescriptions = async (patientId) => {

    const sql = `
        SELECT
            prescription_id,
            patient_id,
            medicine_name,
            quantity,
            prescription_date
        FROM prescriptions
        WHERE patient_id = ?
        ORDER BY prescription_date DESC
    `;

    const [result] = await pool.query(sql, [patientId]);

    return result;
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Show only patients that have prescriptions in the selection dropdown.
export const getReceiptPatients = async () => {

    const sql = `
        SELECT DISTINCT
            p.patient_id,
            p.first_name,
            p.middle_name,
            p.last_name
        FROM patient p
        INNER JOIN prescriptions pr
            ON pr.patient_id = p.patient_id
        ORDER BY p.last_name ASC, p.first_name ASC
    `;

    const [result] = await pool.query(sql);

    return result;
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Check that the generated receipt number is not already used.
export const receiptNumberExists = async (receiptNumber, connection = pool) => {

    const [result] = await connection.query(
        `SELECT receipt_id
         FROM digital_receipts
         WHERE receipt_number = ?`,
        [receiptNumber]
    );

    return result.length > 0;
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Save the receipt header. The connection is passed during a transaction.
export const insertDigitalReceipt = async (receipt, connection = pool) => {

    const { receipt_number, patient_id, doctor_id, notes } = receipt;

    const [result] = await connection.query(
        `INSERT INTO digital_receipts
        (receipt_number, patient_id, doctor_id, receipt_date, notes)
        VALUES (?, ?, ?, NOW(), ?)`,
        [
            receipt_number,
            patient_id,
            doctor_id,
            notes || null
        ]
    );

    return result;
};

// WBS 1.3.1 – Generate Digital Medicine Receipt
// Save one medicine item linked to the receipt and the original prescription.
export const insertDigitalReceiptItem = async (item, connection = pool) => {

    const {
        receipt_id,
        prescription_id,
        medicine_name,
        quantity,
        prescription_date
    } = item;

    const [result] = await connection.query(
        `INSERT INTO digital_receipt_items
        (receipt_id, prescription_id, medicine_name, quantity, prescription_date)
        VALUES (?, ?, ?, ?, ?)`,
        [
            receipt_id,
            prescription_id || null,
            medicine_name,
            quantity,
            prescription_date
        ]
    );

    return result;
};

// WBS 1.3.2 – Display Digital Medicine Receipt
// Get the latest saved receipt header for one patient.
export const getSavedReceiptByPatientId = async (patientId) => {

    const sql = `
        SELECT
            dr.receipt_id,
            dr.receipt_number,
            dr.receipt_date,
            dr.notes,
            dr.patient_id,
            dr.doctor_id,
            d.doctor_name,
            p.first_name,
            p.middle_name,
            p.last_name,
            p.birth_date,
            p.gender,
            p.address,
            p.contact_number
        FROM digital_receipts dr
        INNER JOIN patient p
            ON dr.patient_id = p.patient_id
        LEFT JOIN doctor d
            ON dr.doctor_id = d.doctor_id
        WHERE dr.patient_id = ?
        ORDER BY dr.receipt_date DESC, dr.receipt_id DESC
        LIMIT 1
    `;

    const [result] = await pool.query(sql, [patientId]);

    return result[0] || null;
};

// WBS 1.3.2 – Display Digital Medicine Receipt
// Get the saved medicine items that belong to one receipt.
export const getSavedReceiptItems = async (receiptId) => {

    const sql = `
        SELECT
            item_id,
            receipt_id,
            prescription_id,
            medicine_name,
            quantity,
            prescription_date
        FROM digital_receipt_items
        WHERE receipt_id = ?
        ORDER BY item_id ASC
    `;

    const [result] = await pool.query(sql, [receiptId]);

    return result;
};
