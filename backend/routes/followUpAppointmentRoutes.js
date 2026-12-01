
import express from "express";

import {
    getFollowUpAppointments,
    getDailyFollowUpAppointments,
    addFollowUpAppointment,
    updateFollowUpAppointment
} from "../controllers/followUpAppointmentController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// WBS 2.2.1 – Manage Follow-up Appointment Schedules
// Only authorized nurses may manage follow-up schedules.
router.get("/all", requireAuth, requireRole("nurse"), getFollowUpAppointments);
router.get("/daily", requireAuth, requireRole("nurse"), getDailyFollowUpAppointments);
router.post("/add", requireAuth, requireRole("nurse"), addFollowUpAppointment);
router.put("/update/:id", requireAuth, requireRole("nurse"), updateFollowUpAppointment);

export default router;
