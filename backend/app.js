import "dotenv/config";
import express from "express";
import cors from "cors";
import medicineRoutes from "./routes/medicineRoutes.js";
import medicineAdministrationRoutes from "./routes/medicineAdministrationRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import doctorAvailabilityRoutes from "./routes/doctorAvailabilityRoutes.js";
import medicalRecordRoutes from "./routes/medicalRecordRoutes.js";
import followUpAppointmentRoutes from "./routes/followUpAppointmentRoutes.js";
import patientRoutes from './routes/patientRoutes.js';
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

// Allow only the local React dev server to send the login cookie.
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        const isLocalDevOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
        callback(null, isLocalDevOrigin);
    },
    credentials: true
}));
app.use(express.json());

// Login and Security Requirements - authentication API.
app.use("/api/auth", authRoutes);

app.use("/medicine", medicineRoutes);
app.use("/medicine-administration", medicineAdministrationRoutes);
app.use("/appointment", appointmentRoutes);
app.use("/availability", doctorAvailabilityRoutes);
app.use("/medical-records", medicalRecordRoutes);
app.use("/follow-up-appointments", followUpAppointmentRoutes);
app.use('/patient', patientRoutes);
app.use("/prescriptions", prescriptionRoutes);

app.get("/", (req, res) => {
    res.send("Municipal Health Center API is running.");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Listening to port " + PORT);
});