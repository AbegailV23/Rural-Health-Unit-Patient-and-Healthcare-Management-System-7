import express from "express";

import * as availabilityController from "../controllers/doctorAvailabilityController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL DOCTORS
router.get("/doctors", availabilityController.getDoctors);

// GET ALL HEALTH SERVICES
router.get("/health-services", availabilityController.getHealthServices);

// GET ALL AVAILABILITY
router.get("/all", availabilityController.getAvailability);

// WBS 1.2.1 – Manage Doctor Availability
// Old write paths are kept for compatibility, but they now use the same
// session-based doctor checks as the new /doctor write endpoints.
// The frontend doctor name is ignored by the doctor-scoped service.

// ADD AVAILABILITY (PROTECTED DOCTOR ROUTE)
router.post(
    "/add",
    requireAuth,
    requireRole("doctor"),
    availabilityController.createDoctorAvailability
);

// UPDATE AVAILABILITY (PROTECTED DOCTOR ROUTE)
router.put(
    "/update/:id",
    requireAuth,
    requireRole("doctor"),
    availabilityController.updateDoctorAvailability
);

// WBS 1.2.1 – Manage Doctor Availability
// These /doctor routes use the logged-in doctor from the session cookie.
// The public GET routes at the top remain for patient-facing features.
// The old write paths above are now protected doctor routes.

// GET HEALTH SERVICES FOR THE DOCTOR FORM
router.get(
    "/doctor/health-services",
    requireAuth,
    requireRole("doctor"),
    availabilityController.getDoctorHealthServices
);

// GET THE LOGGED-IN DOCTOR'S SCHEDULES
router.get(
    "/doctor",
    requireAuth,
    requireRole("doctor"),
    availabilityController.getDoctorAvailability
);

// ADD A SCHEDULE FOR THE LOGGED-IN DOCTOR
router.post(
    "/doctor/add",
    requireAuth,
    requireRole("doctor"),
    availabilityController.createDoctorAvailability
);

// EDIT ONE OF THE LOGGED-IN DOCTOR'S SCHEDULES
router.put(
    "/doctor/update/:id",
    requireAuth,
    requireRole("doctor"),
    availabilityController.updateDoctorAvailability
);

// UPDATE THE STATUS OF ONE OF THE LOGGED-IN DOCTOR'S SCHEDULES
router.patch(
    "/doctor/status/:id",
    requireAuth,
    requireRole("doctor"),
    availabilityController.updateDoctorAvailabilityStatus
);

export default router;