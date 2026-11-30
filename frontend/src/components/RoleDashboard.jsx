// Login and Security Requirements - Role-based dashboard access
// Only the pages assigned to the logged-in role are rendered.

import { useState } from "react";

import PharmacistDashboard from "../pages/PharmacistDashboard.jsx";
import DoctorAppointmentPage from "../pages/DoctorAppointmentPage.jsx";
import DoctorAvailability from "./DoctorAvailability.jsx";
import NurseMedicalRecordsPage from "../pages/NurseMedicalRecordsPage.jsx";
import FollowUpAppointmentPage from "../pages/FollowUpAppointmentPage.jsx";
import PatientAvailabilityPage from "../pages/patientAvailabilityPage.jsx";
import DoctorPrescriptionPage from "../pages/DoctorPrescriptionPage.jsx";

// Doctor Dashboard Sidebar Navigation
// Doctor modules are listed here so only the selected module is shown.
const doctorPages = [
    {
        key: "appointments",
        label: "Doctor Appointment Records",
        Component: DoctorAppointmentPage
    },
    {
        key: "availability",
        label: "Doctor Availability",
        Component: DoctorAvailability
    },
    {
        key: "receipt",
        label: "Digital Medicine Receipt",
        Component: DoctorPrescriptionPage
    }
];

// Nurse Sidebar Navigation
// These are the existing nurse pages shown by the dedicated sidebar.
const nursePages = [
    {
        key: "medical-records",
        Component: NurseMedicalRecordsPage
    },
    {
        key: "follow-up",
        Component: FollowUpAppointmentPage
    }
];

// Patient Sidebar Navigation
// These are the existing patient pages shown by the dedicated sidebar.
const patientPages = [
    {
        key: "appointment",
        Component: PatientAvailabilityPage
    }
];

const pagesByRole = {
    nurse: [
        NurseMedicalRecordsPage,
        FollowUpAppointmentPage
    ],
    patient: [
        PatientAvailabilityPage
    ],
    pharmacist: [
        PharmacistDashboard
    ]
};

function RoleDashboard({ user, onLogout, logoutError }) {
    // Prefer the dashboard name decided by the server.
    const role = user.dashboard || user.role;
    const isDoctor = role === "doctor";
    const pages = isDoctor ? doctorPages : pagesByRole[role];

    // Doctor Dashboard Sidebar Navigation
    // Appointment records are shown first after doctor login.
    const [activeDoctorPage, setActiveDoctorPage] = useState("appointments");

    // Nurse Sidebar Navigation
    // Medical records are shown first after nurse login.
    const [activeNursePage, setActiveNursePage] = useState("medical-records");

    // Patient Sidebar Navigation
    // Appointment booking is shown first after patient login.
    const [activePatientPage, setActivePatientPage] = useState("appointment");

    // Pharmacist Sidebar Navigation
    // Medicine Inventory is shown first after pharmacist login.
    const [activePharmacistPage, setActivePharmacistPage] = useState(
        "medicine-inventory"
    );

    if (!pages) {
        return (
            <div className="access-denied">
                <h1>Access denied</h1>
                <p>Your account role is not recognised.</p>
                <button type="button" onClick={onLogout}>Log out</button>
            </div>
        );
    }

    const dashboardTitle = (
        <div>
            <h1>{user.dashboard_title} Dashboard</h1>
            <p>Welcome, {user.full_name}</p>
        </div>
    );

    const dashboardLogout = (
        <div className="dashboard-actions">
            {logoutError && <span className="logout-error">{logoutError}</span>}
            <button type="button" onClick={onLogout}>Log out</button>
        </div>
    );

}export default RoleDashboard;