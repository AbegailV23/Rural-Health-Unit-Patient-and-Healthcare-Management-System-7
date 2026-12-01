// ==========================================
// Login and Security Requirements - Role-based dashboard access
// ==========================================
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
    nurse: nursePages,
    patient: patientPages,
    pharmacist: [{ key: "medicine-inventory", Component: PharmacistDashboard }]
};

function RoleDashboard({ user, onLogout, logoutError }) {
    // Prefer the dashboard name decided by the server.
    const role = user.dashboard || user.role;
    const isDoctor = role === "doctor";
    const pages = isDoctor ? doctorPages : pagesByRole[role];
    const displayName =
        user.display_name ||
        (role === "patient" ? user.full_name : user.dashboard_title) ||
        "Unknown";

    // Doctor Dashboard Sidebar Navigation
    // Appointment records are shown first after doctor login.
    const [activeDoctorPage, setActiveDoctorPage] = useState("appointments");

    if (!pages) {
        return (
            <div className="access-denied">
                <h1>Access denied</h1>
                <p>Your account role is not recognised.</p>
                <button type="button" onClick={onLogout}>Log out</button>
            </div>
        );
    }

    // Doctor Dashboard Sidebar Navigation
    // Show only the selected doctor module beside the sidebar.
    if (isDoctor) {
        const activePage =
            doctorPages.find((item) => item.key === activeDoctorPage) ||
            doctorPages[0];
        const ActivePage = activePage.Component;

        return (
            <div className="role-dashboard doctor-dashboard">
                <aside className="doctor-sidebar">
                    <h1 className="doctor-sidebar-title">Doctor Dashboard</h1>

                    <div className="sidebar-account">
                        <span>Signed in as</span>
                        <strong>{displayName}</strong>
                    </div>

                    {doctorPages.map((item) => (
                        <button
                            type="button"
                            key={item.key}
                            className={
                                "doctor-sidebar-item" +
                                (activeDoctorPage === item.key ? " active" : "")
                            }
                            onClick={() => setActiveDoctorPage(item.key)}
                        >
                            {item.label}
                        </button>
                    ))}

                    <div className="doctor-sidebar-footer">
                        {logoutError && (
                            <span className="logout-error">{logoutError}</span>
                        )}
                        <button
                            type="button"
                            className="doctor-logout-button"
                            onClick={onLogout}
                        >
                            Log out
                        </button>
                    </div>
                </aside>

                <main className="dashboard-content doctor-dashboard-content">
                    <ActivePage />
                </main>
            </div>
        );
    }

    // Existing nurse, patient and pharmacist modules are kept available.
    return (
        <div className="role-dashboard">
            <div className="dashboard-topbar">
                <div>
                    <h1>{user.dashboard_title} Dashboard</h1>
                    <p>Welcome, {user.full_name}</p>
                </div>
                <div className="dashboard-actions">
                    {logoutError && (
                        <span className="logout-error">{logoutError}</span>
                    )}
                    <button type="button" onClick={onLogout}>Log out</button>
                </div>
            </div>

            <main className="dashboard-content">
                {pages.map((item) => {
                    const Page = item.Component;
                    return <Page key={item.key} />;
                })}
            </main>
        </div>
    );
}

export default RoleDashboard;
