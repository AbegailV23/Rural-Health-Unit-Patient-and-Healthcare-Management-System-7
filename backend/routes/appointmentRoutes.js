import * as appointmentController from '../controllers/appointmentController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import express from "express";

const appointmentRoutes = express.Router();

// WBS 1.1.1 – Retrieve Appointment Records
// Protected doctor appointment retrieval route.
appointmentRoutes.get(
    '/doctor',
    requireAuth,
    requireRole('doctor'),
    appointmentController.fetchDoctorAppointments
);

export default appointmentRoutes;