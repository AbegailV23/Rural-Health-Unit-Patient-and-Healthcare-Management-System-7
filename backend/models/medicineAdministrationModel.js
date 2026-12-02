import pool from "../config/db.js";

// WBS 4.2.1 – Record Patient Medicine Administration
// Writes only to the existing medicine_administration table.
export async function insertMedicineAdministration(record) {
    const {
        patient_id,
        medicine_id,
        quantity,
        administration_date,
        administered_by,
        notes
    } = record;

    return await pool.query(
        `INSERT INTO medicine_administration
        (patient_id, medicine_id, quantity, administration_date, administered_by, notes)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            patient_id,
            medicine_id,
            quantity,
            administration_date,
            administered_by,
            notes
        ]
    );
}