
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
