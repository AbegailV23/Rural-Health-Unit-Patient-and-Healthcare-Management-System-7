import * as patientModel from '../models/patientModel.js';

// Create a validation error that the controller can return as 400
const createValidationError = (message) => {
    const error = new Error(message);
    error.status = 400;
    return error;
};

// Convert minutes into HH:MM:00 format
const formatTime = (totalMinutes) => {

    const hour = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return String(hour).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":00";
};

// Normalize appointment time into HH:MM:00 format
const normalizeTime = (time) => {

    const parts = String(time).trim().split(":");

    if (parts.length < 2) {
        throw createValidationError("Invalid appointment time.");
    }

    const hour = Number(parts[0]);
    const minutes = Number(parts[1]);

    if (
        Number.isNaN(hour) || Number.isNaN(minutes) ||
        hour < 0 || hour > 23 ||
        minutes < 0 || minutes > 59
    ) {
        throw createValidationError("Invalid appointment time.");
    }

    return formatTime(hour * 60 + minutes);
};

// Retrieve available appointment slots
export const fetchAvailableSlots = async () => {

    const schedules = await patientModel.fetchDoctorSchedules();
    const appointments = await patientModel.fetchAppointments();

    // Store generated time slots
    const availableSlots = [];

    // Loop through each doctor schedule
    schedules.forEach((schedule) => {

        // Convert start and end time into minutes
        const startParts = schedule.start_time.split(":");
        const endParts = schedule.end_time.split(":");

        const startMinutes =
            Number(startParts[0]) * 60 + Number(startParts[1]);

        const endMinutes =
            Number(endParts[0]) * 60 + Number(endParts[1]);

        // Generate 1-hour slots
        for (let time = startMinutes; time + 60 <= endMinutes; time += 60) {

            const startTime = formatTime(time);
            const endTime = formatTime(time + 60);

            // Check existing appointment for this availability, date and time
            // Cancelled appointments do not occupy the slot
            const isOccupied = appointments.some((appointment) =>
                Number(appointment.doctor_availability_id) === Number(schedule.id) &&
                String(appointment.appointment_date).slice(0, 10) ===
                    String(schedule.available_date).slice(0, 10) &&
                String(appointment.appointment_time).slice(0, 8) === startTime &&
                String(appointment.status).trim().toLowerCase() !== "cancelled"
            );

            // Add generated slot
            availableSlots.push({
                doctor_availability_id: schedule.id,
                doctor_id: schedule.doctor_id,
                doctor_name: schedule.doctor_name,
                service_id: schedule.service_id,
                available_date: schedule.available_date,
                start_time: startTime,
                end_time: endTime,
                status: isOccupied ? "Occupied" : "Available"
            });

        }

    });

    return availableSlots;
};

// Book an appointment and make the selected slot occupied
export const bookAppointment = async (data) => {

    const {
        patient_name,
        patient_id,
        doctor_availability_id,
        appointment_date,
        appointment_time
    } = data;

    if (
        !patient_name ||
        !doctor_availability_id ||
        !appointment_date ||
        !appointment_time
    ) {
        throw createValidationError(
            "Patient name, schedule, date and time are required."
        );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(appointment_date))) {
        throw createValidationError("Invalid appointment date.");
    }

    const normalizedTime = normalizeTime(appointment_time);

    // Check again that the slot is still available before saving
    const slots = await fetchAvailableSlots();

    const selectedSlot = slots.find((slot) =>
        Number(slot.doctor_availability_id) === Number(doctor_availability_id) &&
        String(slot.available_date).slice(0, 10) === String(appointment_date).slice(0, 10) &&
        slot.start_time === normalizedTime
    );

    if (!selectedSlot || selectedSlot.status !== "Available") {
        throw createValidationError(
            "This slot is no longer available. Please refresh and choose another time."
        );
    }

    const result = await patientModel.createAppointment({
        patient_name: String(patient_name).trim(),
        patient_id: patient_id || null,
        doctor_availability_id: doctor_availability_id,
        appointment_date: String(appointment_date).slice(0, 10),
        appointment_time: normalizedTime
    });

    return {
        id: result.insertId,
        message: "Appointment confirmed."
    };
};