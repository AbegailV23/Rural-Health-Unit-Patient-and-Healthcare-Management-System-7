import * as availabilityService from "../services/doctorAvailabilityService.js";

// GET ALL AVAILABILITY
export const getAvailability = async (req, res) => {
    try {
        const result = await availabilityService.fetchAvailability();

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET ALL DOCTORS
export const getDoctors = async (req, res) => {
    try {
        const result = await availabilityService.fetchDoctors();

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET ALL HEALTH SERVICES
export const getHealthServices = async (req, res) => {
    try {
        const result = await availabilityService.fetchHealthServices();

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE AVAILABILITY
export const createAvailability = async (req, res) => {
    try {
        const result = await availabilityService.createAvailability(req.body);

        res.status(201).json({
            message: "Doctor availability added successfully.",
            id: result.insertId
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// UPDATE AVAILABILITY
export const updateAvailability = async (req, res) => {
    try {
        const result = await availabilityService.editAvailability(
            req.params.id,
            req.body
        );

        res.status(200).json({
            message: "Doctor availability updated successfully.",
            affectedRows: result.affectedRows
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// WBS 1.2.1 – Manage Doctor Availability
// Sends a clear status code when the service reports a validation or access error.
const sendDoctorAvailabilityError = (res, error) => {
    res.status(error.statusCode || 500).json({
        message: error.message
    });
};

// WBS 1.2.1 – Manage Doctor Availability
// Get only the schedules owned by the logged-in doctor.
export const getDoctorAvailability = async (req, res) => {
    try {
        const result = await availabilityService.fetchDoctorAvailability(
            req.user.doctor_id
        );

        res.status(200).json(result);

    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};

// WBS 1.2.1 – Manage Doctor Availability
// Services for the doctor's add/edit form.
export const getDoctorHealthServices = async (req, res) => {
    try {
        const result = await availabilityService.fetchHealthServices();

        res.status(200).json(result);

    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};

// WBS 1.2.1 – Manage Doctor Availability
// Add a schedule for the logged-in doctor only.
export const createDoctorAvailability = async (req, res) => {
    try {
        const result = await availabilityService.createDoctorAvailability(
            req.user.doctor_id,
            req.body || {}
        );

        res.status(201).json({
            message: "Doctor availability added successfully.",
            id: result.insertId
        });

    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};

// WBS 1.2.1 – Manage Doctor Availability
// Edit a schedule only when it belongs to the logged-in doctor.
export const updateDoctorAvailability = async (req, res) => {
    try {
        const result = await availabilityService.editDoctorAvailability(
            req.user.doctor_id,
            req.params.id,
            req.body || {}
        );

        res.status(200).json({
            message: "Doctor availability updated successfully.",
            affectedRows: result.affectedRows
        });

    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};

// WBS 1.2.1 – Manage Doctor Availability
// Change the status of the logged-in doctor's own schedule.
export const updateDoctorAvailabilityStatus = async (req, res) => {
    try {
        const body = req.body || {};

        const result = await availabilityService.changeDoctorAvailabilityStatus(
            req.user.doctor_id,
            req.params.id,
            body.status
        );

        res.status(200).json({
            message: "Availability status updated successfully.",
            affectedRows: result.affectedRows
        });

    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};

