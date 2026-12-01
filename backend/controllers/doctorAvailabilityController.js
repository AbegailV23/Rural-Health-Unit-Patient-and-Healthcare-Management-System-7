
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
const sendDoctorAvailabilityError = (res, error) => {
    console.error("Doctor Availability Error:", error);

    res.status(error.statusCode || 500).json({
        message: error.message
    });
};

// WBS 1.2.1 – GET DOCTOR AVAILABILITY
export const getDoctorAvailability = async (req, res) => {
    try {
        console.log("Logged-in doctor ID:", req.user?.doctor_id);

        const result = await availabilityService.fetchDoctorAvailability(
            req.user?.doctor_id
        );

        console.log("Retrieved schedules:", result);

        res.status(200).json(result);
    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};

// WBS 1.2.1 – GET DOCTOR HEALTH SERVICES
export const getDoctorHealthServices = async (req, res) => {
    try {
        const result = await availabilityService.fetchHealthServices();

        console.log("Retrieved health services:", result);

        res.status(200).json(result);
    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};

// WBS 1.2.1 – ADD DOCTOR AVAILABILITY
export const createDoctorAvailability = async (req, res) => {
    try {
        const result = await availabilityService.createDoctorAvailability(
            req.user?.doctor_id,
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

// WBS 1.2.1 – UPDATE DOCTOR AVAILABILITY
export const updateDoctorAvailability = async (req, res) => {
    try {
        const result = await availabilityService.editDoctorAvailability(
            req.user?.doctor_id,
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

// WBS 1.2.1 – UPDATE AVAILABILITY STATUS
export const updateDoctorAvailabilityStatus = async (req, res) => {
    try {
        const result = await availabilityService.changeDoctorAvailabilityStatus(
            req.user?.doctor_id,
            req.params.id,
            req.body?.status
        );

        res.status(200).json({
            message: "Availability status updated successfully.",
            affectedRows: result.affectedRows
        });
    } catch (error) {
        sendDoctorAvailabilityError(res, error);
    }
};
