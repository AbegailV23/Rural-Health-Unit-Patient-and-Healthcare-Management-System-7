import * as doctorAvailability from "../models/doctorAvailability.js";
import ValidationError from "../utils/ValidationError.js";

// VALIDATE DATE AND TIME
const validateSchedule = (data, requireService = true) => {
    const {
        doctor_name,
        service_id,
        available_date,
        start_time,
        end_time
    } = data;

    // CHECK REQUIRED FIELDS
    if (!doctor_name || !available_date || !start_time || !end_time) {
        throw new Error("All fields are required.");
    }

    // CHECK HEALTH SERVICE
    if (requireService && !service_id) {
        throw new Error("Please select a health service.");
    }

    // VALIDATE DATE FORMAT
    if (!/^\d{4}-\d{2}-\d{2}$/.test(available_date)) {
        throw new Error("Invalid date format. Use YYYY-MM-DD.");
    }

    // VALIDATE ACTUAL CALENDAR DATE
    const [year, month, day] = available_date.split("-").map(Number);

    const selectedDate = new Date(0);
    selectedDate.setFullYear(year, month - 1, day);
    selectedDate.setHours(0, 0, 0, 0);

    if (
        selectedDate.getFullYear() !== year ||
        selectedDate.getMonth() !== month - 1 ||
        selectedDate.getDate() !== day
    ) {
        throw new Error("Invalid calendar date.");
    }

    // PREVENT PAST DATES
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        throw new Error("Cannot select a past date.");
    }

    // VALIDATE TIME FORMAT
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

    if (!timePattern.test(start_time) || !timePattern.test(end_time)) {
        throw new Error("Invalid time format.");
    }

    // VALIDATE TIME RANGE
    if (start_time >= end_time) {
        throw new Error("End time must be later than start time.");
    }
};

// GET ALL AVAILABILITY
export const fetchAvailability = async () => {
    return await doctorAvailability.getAllAvailability();
};

// GET ALL DOCTORS
export const fetchDoctors = async () => {
    return await doctorAvailability.getAllDoctors();
};

// GET ALL HEALTH SERVICES
export const fetchHealthServices = async () => {
    return await doctorAvailability.getAllHealthServices();
};

// CREATE AVAILABILITY
export const createAvailability = async (data) => {
    validateSchedule(data);

    const conflict = await doctorAvailability.checkConflict(
        data.doctor_name,
        data.available_date,
        data.start_time,
        data.end_time
    );

    if (conflict) {
        throw new Error("Doctor already has a conflicting schedule.");
    }

    return await doctorAvailability.addAvailability(data);
};

// UPDATE AVAILABILITY
export const editAvailability = async (id, data) => {
    const existing = await doctorAvailability.getAvailabilityById(id);

    if (!existing) {
        throw new Error("Availability record not found.");
    }

    // Existing schedules may not have a service_id yet.
    validateSchedule(data, false);

    if (!["Available", "Unavailable"].includes(data.status)) {
        throw new Error("Invalid availability status.");
    }

    const conflict = await doctorAvailability.checkConflict(
        data.doctor_name,
        data.available_date,
        data.start_time,
        data.end_time,
        id
    );

    if (conflict && data.status === "Available") {
        throw new Error("Doctor already has a conflicting schedule.");
    }

    return await doctorAvailability.updateAvailability(id, data);
};

// WBS 1.2.1 – Manage Doctor Availability
// The doctor name is always resolved from the authenticated session.
const VALID_STATUSES = ["Available", "Unavailable"];

// WBS 1.2.1 – Manage Doctor Availability
// Find the doctor linked to the logged-in account.
const getDoctorNameForSession = async (doctorId) => {
    if (!doctorId) {
        throw new ValidationError(
            "Doctor account is not linked to a doctor record.",
            400
        );
    }

    const doctor = await doctorAvailability.getDoctorNameById(doctorId);

    if (!doctor) {
        throw new ValidationError("Doctor record not found.", 404);
    }

    return doctor.doctor_name;
};

// WBS 1.2.1 – Manage Doctor Availability
// Check that the selected service exists in the database.
const checkSelectedService = async (serviceId) => {
    if (!serviceId) {
        throw new ValidationError("Please select a health service.", 400);
    }

    const service = await doctorAvailability.getServiceById(serviceId);

    if (!service) {
        throw new ValidationError("Selected health service does not exist.", 400);
    }
};

// WBS 1.2.1 – Manage Doctor Availability
// Turn simple validation messages into clear 400 responses for the doctor API.
const validateDoctorSchedule = (schedule) => {
    try {
        validateSchedule(schedule);
    } catch (error) {
        throw new ValidationError(error.message, 400);
    }
};

// WBS 1.2.1 – Manage Doctor Availability
// Show only the logged-in doctor's schedules.
export const fetchDoctorAvailability = async (doctorId) => {
    const doctorName = await getDoctorNameForSession(doctorId);

    return await doctorAvailability.getAvailabilityByDoctorName(doctorName);
};

// WBS 1.2.1 – Manage Doctor Availability
// Save a new schedule for the logged-in doctor.
export const createDoctorAvailability = async (doctorId, data) => {
    const doctorName = await getDoctorNameForSession(doctorId);
    const status = data.status || "Available";

    if (!VALID_STATUSES.includes(status)) {
        throw new ValidationError("Invalid availability status.", 400);
    }

    await checkSelectedService(data.service_id);

    // Doctor name always comes from the session, never from the request body.
    const schedule = {
        ...data,
        doctor_name: doctorName,
        status
    };

    validateDoctorSchedule(schedule);

    if (status === "Available") {
        const conflict = await doctorAvailability.checkConflict(
            doctorName,
            schedule.available_date,
            schedule.start_time,
            schedule.end_time
        );

        if (conflict) {
            throw new ValidationError(
                "Doctor already has a conflicting schedule.",
                400
            );
        }
    }

    return await doctorAvailability.addAvailability(schedule);
};

// WBS 1.2.1 – Manage Doctor Availability
// Update only a schedule owned by the logged-in doctor.
export const editDoctorAvailability = async (doctorId, id, data) => {
    const doctorName = await getDoctorNameForSession(doctorId);

    const existing = await doctorAvailability.getAvailabilityByIdForDoctor(
        id,
        doctorName
    );

    if (!existing) {
        throw new ValidationError("Availability record not found.", 404);
    }

    const status = data.status || existing.status;

    if (!VALID_STATUSES.includes(status)) {
        throw new ValidationError("Invalid availability status.", 400);
    }

    await checkSelectedService(data.service_id);

    const schedule = {
        ...data,
        doctor_name: doctorName,
        status
    };

    validateDoctorSchedule(schedule);

    if (status === "Available") {
        const conflict = await doctorAvailability.checkConflict(
            doctorName,
            schedule.available_date,
            schedule.start_time,
            schedule.end_time,
            id
        );

        if (conflict) {
            throw new ValidationError(
                "Doctor already has a conflicting schedule.",
                400
            );
        }
    }

    return await doctorAvailability.updateAvailabilityForDoctor(
        id,
        doctorName,
        schedule
    );
};

// WBS 1.2.1 – Manage Doctor Availability
// Change only the status of a doctor's own schedule.
export const changeDoctorAvailabilityStatus = async (
    doctorId,
    id,
    status
) => {
    const doctorName = await getDoctorNameForSession(doctorId);

    if (!VALID_STATUSES.includes(status)) {
        throw new ValidationError("Invalid availability status.", 400);
    }

    const existing = await doctorAvailability.getAvailabilityByIdForDoctor(
        id,
        doctorName
    );

    if (!existing) {
        throw new ValidationError("Availability record not found.", 404);
    }

    if (status === "Available") {
        const conflict = await doctorAvailability.checkConflict(
            doctorName,
            existing.available_date,
            existing.start_time,
            existing.end_time,
            id
        );

        if (conflict) {
            throw new ValidationError(
                "Doctor already has a conflicting schedule.",
                400
            );
        }
    }

    return await doctorAvailability.updateAvailabilityStatusForDoctor(
        id,
        doctorName,
        status
    );
};
