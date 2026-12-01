import db from "../config/db.js";

// WBS 1.2.1 – Manage Doctor Availability
// Database access for the logged-in doctor's own schedules.

// GET ALL DOCTORS
export const getAllDoctors = async () => {
    const [rows] = await db.query(
        `SELECT doctor_id, doctor_name
         FROM doctor
         ORDER BY doctor_name ASC`
    );

    return rows;
};

// GET ALL HEALTH SERVICES
export const getAllHealthServices = async () => {
    const [rows] = await db.query(
        `SELECT service_id, service_name
         FROM health_service
         ORDER BY service_name ASC`
    );

    return rows;
};

// WBS 1.2.1 – Manage Doctor Availability
// Find the doctor name linked to the logged-in account.
export const getDoctorNameById = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT doctor_name
         FROM doctor
         WHERE doctor_id = ?`,
        [doctorId]
    );

    return rows[0] || null;
};

// WBS 1.2.1 – Manage Doctor Availability
// Check that the selected health service really exists.
export const getServiceById = async (serviceId) => {
    const [rows] = await db.query(
        `SELECT service_id, service_name
         FROM health_service
         WHERE service_id = ?`,
        [serviceId]
    );

    return rows[0] || null;
};

// GET ALL DOCTOR AVAILABILITY
export const getAllAvailability = async () => {
    const [rows] = await db.query(
        `SELECT
            da.id,
            da.doctor_name,
            da.service_id,
            hs.service_name,
            da.available_date,
            da.start_time,
            da.end_time,
            da.status,
            da.created_at
         FROM doctor_availability da
         LEFT JOIN health_service hs
         ON da.service_id = hs.service_id
         ORDER BY da.available_date ASC, da.start_time ASC`
    );

    return rows;
};

// WBS 1.2.1 – Manage Doctor Availability
// Return only the schedules that belong to the logged-in doctor.
export const getAvailabilityByDoctorName = async (doctorName) => {
    const [rows] = await db.query(
        `SELECT
            da.id,
            da.doctor_name,
            da.service_id,
            hs.service_name,
            da.available_date,
            da.start_time,
            da.end_time,
            da.status,
            da.created_at
         FROM doctor_availability da
         LEFT JOIN health_service hs
            ON da.service_id = hs.service_id
         WHERE da.doctor_name = ?
         ORDER BY da.available_date ASC, da.start_time ASC`,
        [doctorName]
    );

    return rows;
};

// GET AVAILABILITY BY ID
export const getAvailabilityById = async (id) => {
    const [rows] = await db.query(
        `SELECT * FROM doctor_availability
         WHERE id = ?`,
        [id]
    );

    return rows[0];
};

// WBS 1.2.1 – Manage Doctor Availability
// Find a schedule only when it belongs to the logged-in doctor.
export const getAvailabilityByIdForDoctor = async (id, doctorName) => {
    const [rows] = await db.query(
        `SELECT * FROM doctor_availability
         WHERE id = ? AND doctor_name = ?`,
        [id, doctorName]
    );

    return rows[0] || null;
};

// CHECK CONFLICTING SCHEDULE
export const checkConflict = async (
    doctor_name,
    available_date,
    start_time,
    end_time,
    excludeId = null
) => {
    const [rows] = await db.query(
        `SELECT id FROM doctor_availability
         WHERE doctor_name = ?
         AND available_date = ?
         AND status = 'Available'
         AND start_time < ?
         AND end_time > ?
         AND id != ?`,
        [
            doctor_name,
            available_date,
            end_time,
            start_time,
            excludeId || 0
        ]
    );

    return rows.length > 0;
};

// ADD DOCTOR AVAILABILITY
export const addAvailability = async (data) => {
    const {
        doctor_name,
        service_id,
        available_date,
        start_time,
        end_time,
        status = "Available"
    } = data;

    const [result] = await db.query(
        `INSERT INTO doctor_availability
        (doctor_name, service_id, available_date, start_time, end_time, status)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            doctor_name,
            service_id,
            available_date,
            start_time,
            end_time,
            status
        ]
    );

    return result;
};

// UPDATE DOCTOR AVAILABILITY
export const updateAvailability = async (id, data) => {
    const {
        doctor_name,
        service_id,
        available_date,
        start_time,
        end_time,
        status
    } = data;

    const [result] = await db.query(
        `UPDATE doctor_availability
         SET doctor_name = ?,
             service_id = ?,
             available_date = ?,
             start_time = ?,
             end_time = ?,
             status = ?
         WHERE id = ?`,
        [
            doctor_name,
            service_id,
            available_date,
            start_time,
            end_time,
            status,
            id
        ]
    );

    return result;
};

// WBS 1.2.1 – Manage Doctor Availability
// Update a schedule only when the id and doctor name both match.
export const updateAvailabilityForDoctor = async (id, doctorName, data) => {
    const {
        service_id,
        available_date,
        start_time,
        end_time,
        status
    } = data;

    const [result] = await db.query(
        `UPDATE doctor_availability
         SET service_id = ?,
             available_date = ?,
             start_time = ?,
             end_time = ?,
             status = ?
         WHERE id = ? AND doctor_name = ?`,
        [
            service_id,
            available_date,
            start_time,
            end_time,
            status,
            id,
            doctorName
        ]
    );

    return result;
};

// WBS 1.2.1 – Manage Doctor Availability
// Change only the status of a doctor's own schedule.
export const updateAvailabilityStatusForDoctor = async (
    id,
    doctorName,
    status
) => {
    const [result] = await db.query(
        `UPDATE doctor_availability
         SET status = ?
         WHERE id = ? AND doctor_name = ?`,
        [status, id, doctorName]
    );

    return result;
};
