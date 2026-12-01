import pool from '../config/db.js';

// Retrieve doctor schedules
export const fetchDoctorSchedules = async () => {
    const [rows] = await pool.query(
        `SELECT
            doctor_availability.id,
            doctor.doctor_id,
            doctor_availability.doctor_name,
            doctor_availability.service_id,
            doctor_availability.available_date,
            doctor_availability.start_time,
            doctor_availability.end_time,
            doctor_availability.status
        FROM doctor_availability
        LEFT JOIN doctor
            ON doctor_availability.doctor_name = doctor.doctor_name
        WHERE doctor_availability.status = 'Available'
        AND doctor_availability.available_date >= CURDATE()
        ORDER BY
            doctor_availability.available_date ASC,
            doctor_availability.start_time ASC`
    );

    return rows;
};

// Retrieve existing appointments
export const fetchAppointments = async () => {
    const [rows] = await pool.query(
        `SELECT
            id,
            patient_name,
            appointment_date,
            appointment_time,
            status,
            patient_id,
            doctor_availability_id
        FROM appointment`
    );

    return rows;
};

// Create a patient appointment
export const createAppointment = async (data) => {
    const {
        patient_name,
        appointment_date,
        appointment_time,
        patient_id,
        doctor_availability_id
    } = data;

    const [result] = await pool.query(
        `INSERT INTO appointment
        (patient_name, appointment_date, appointment_time, status,
         patient_id, doctor_availability_id)
        VALUES (?, ?, ?, 'Scheduled', ?, ?)`,
        [
            patient_name,
            appointment_date,
            appointment_time,
            patient_id || null,
            doctor_availability_id
        ]
    );

    return result;
};