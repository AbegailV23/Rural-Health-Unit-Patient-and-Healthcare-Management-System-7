import pool from '../config/db.js';

// WBS 1.1.1 – Retrieve Appointment Records
// The doctor ID comes from the authenticated session. Appointments are linked
// to a doctor through the existing doctor_availability.doctor_name relationship,
// so a doctor can only receive records from their own schedule.
export const fetchDoctorAppointments = async (doctorId, selectedDate) => {

    let sql = `
        SELECT
            a.id,
            a.patient_name,
            DATE_FORMAT(a.appointment_date, '%Y-%m-%d') AS appointment_date,
            TIME_FORMAT(a.appointment_time, '%H:%i') AS appointment_time,
            a.status
        FROM appointment a
        INNER JOIN doctor_availability da
            ON a.doctor_availability_id = da.id
        WHERE da.doctor_name = (
            SELECT d.doctor_name
            FROM doctor d
            WHERE d.doctor_id = ?
        )
    `;

    const params = [doctorId];

    // Optional filter by the date selected in the appointment interface.
    if (selectedDate) {
        sql += ` AND a.appointment_date = ?`;
        params.push(selectedDate);
    }

    // Organize the records by appointment date and time.
    sql += ` ORDER BY a.appointment_date ASC, a.appointment_time ASC`;

    const [rows] = await pool.query(sql, params);

    return rows;
};
