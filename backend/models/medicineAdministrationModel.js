import pool from "../config/db.js";

// WBS 4.2.1 – Record Patient Medicine Administration
// Writes only to the existing medicine_administration table.
// The optional connection lets the insert join the stock deduction transaction.
export async function insertMedicineAdministration(record, connection = pool) {
    const {
        patient_id,
        medicine_id,
        quantity,
        administration_date,
        administered_by,
        notes,
        stock_deducted
    } = record;

    return await connection.query(
        `INSERT INTO medicine_administration
        (patient_id, medicine_id, quantity, administration_date, administered_by, notes, stock_deducted)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            patient_id,
            medicine_id,
            quantity,
            administration_date,
            administered_by,
            notes,
            stock_deducted === undefined ? 0 : stock_deducted
        ]
    );
}

// WBS 4.2.2 – Locks the selected medicine row while stock is checked and deducted.
export async function findMedicineForUpdate(id, connection) {
    const [rows] = await connection.query(
        `SELECT id, quantity
         FROM medicine
         WHERE id = ?
         FOR UPDATE`,
        [id]
    );

    return rows;
}

// WBS 4.2.2 – Deducts stock only when the remaining quantity is sufficient.
export async function deductMedicineQuantity(id, quantity, connection) {
    const [result] = await connection.query(
        `UPDATE medicine
         SET quantity = quantity - ?
         WHERE id = ? AND quantity >= ?`,
        [quantity, id, quantity]
    );

    return result.affectedRows;
}

// WBS 4.2.2 – Reads records that still need to be applied to stock.
// FOR UPDATE prevents the same pending record from being reconciled twice.
export async function findUndeductedAdministrations(connection) {
    const [rows] = await connection.query(
        `SELECT id, medicine_id, quantity
         FROM medicine_administration
         WHERE stock_deducted = 0
         ORDER BY medicine_id, id
         FOR UPDATE`
    );

    return rows;
}

// WBS 4.2.2 – Marks reconciled records as applied in the same transaction.
export async function markAdministrationsDeducted(ids, connection) {
    if (!ids || ids.length === 0) {
        return 0;
    }

    const placeholders = ids.map(() => "?").join(", ");
    const [result] = await connection.query(
        `UPDATE medicine_administration
         SET stock_deducted = 1
         WHERE id IN (${placeholders}) AND stock_deducted = 0`,
        ids
    );

    return result.affectedRows;
}

// WBS 4.2.2 – Retrieves administration records with display names from joins.
export async function fetchAdministrationRecords(filters = {}) {
    const conditions = [];
    const values = [];

    if (filters.patient_name) {
        const pattern = `%${filters.patient_name}%`;

        conditions.push(
            "(p.first_name LIKE ? OR p.middle_name LIKE ? OR p.last_name LIKE ? OR CONCAT_WS(' ', p.first_name, p.middle_name, p.last_name) LIKE ?)"
        );
        values.push(pattern, pattern, pattern, pattern);
    }

    if (filters.medicine_name) {
        conditions.push("m.name LIKE ?");
        values.push(`%${filters.medicine_name}%`);
    }

    if (filters.administration_date) {
        conditions.push("DATE(ma.administration_date) = ?");
        values.push(filters.administration_date);
    }

    const where = conditions.length > 0
        ? "WHERE " + conditions.join(" AND ")
        : "";

    const [rows] = await pool.query(
        `SELECT
            ma.id,
            ma.patient_id,
            CONCAT_WS(' ', p.first_name, p.middle_name, p.last_name) AS patient_name,
            ma.medicine_id,
            m.name AS medicine_name,
            ma.quantity,
            ma.administration_date,
            u.full_name AS administered_by,
            ma.notes,
            ma.stock_deducted
         FROM medicine_administration ma
         INNER JOIN patient p
            ON ma.patient_id = p.patient_id
         INNER JOIN medicine m
            ON ma.medicine_id = m.id
         LEFT JOIN users u
            ON ma.administered_by = u.user_id
         ${where}
         ORDER BY ma.administration_date DESC, ma.id DESC`,
        values
    );

    return rows;
}