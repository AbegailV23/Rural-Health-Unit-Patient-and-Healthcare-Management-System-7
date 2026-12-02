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
import NurseSidebar from "./NurseSidebar.jsx";
import PatientSidebar from "./PatientSidebar.jsx";
import PharmacistSidebar from "./PharmacistSidebar.jsx";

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
    const displayName =
        user.display_name ||
        (role === "patient" ? user.full_name : user.dashboard_title) ||
        "Unknown";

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
            <p>Welcome, {displayName}</p>
        </div>
    );

    const dashboardLogout = (
        <div className="dashboard-actions">
            {logoutError && <span className="logout-error">{logoutError}</span>}
            <button type="button" onClick={onLogout}>Log out</button>
        </div>
    );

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

    // Nurse Sidebar Navigation
    // Show only the selected nurse module beside the sidebar.
    if (role === "nurse") {
        const activePage =
            nursePages.find((item) => item.key === activeNursePage) ||
            nursePages[0];
        const ActivePage = activePage.Component;

        return (
            <div className="role-dashboard nurse-dashboard">
                <NurseSidebar
                    activeKey={activeNursePage}
                    onSelect={setActiveNursePage}
                    onLogout={onLogout}
                    logoutError={logoutError}
                    displayName={displayName}
                />

                <main className="dashboard-content nurse-dashboard-content">
                    <ActivePage />
                </main>
            </div>
        );
    }

    // Patient Sidebar Navigation
    // Show only the selected patient module beside the sidebar.
    if (role === "patient") {
        const activePage =
            patientPages.find((item) => item.key === activePatientPage) ||
            patientPages[0];
        const ActivePage = activePage.Component;

        return (
            <div className="role-dashboard patient-dashboard">
                <PatientSidebar
                    activeKey={activePatientPage}
                    onSelect={setActivePatientPage}
                    onLogout={onLogout}
                    logoutError={logoutError}
                    displayName={displayName}
                />

                <main className="dashboard-content patient-dashboard-content">
                    <ActivePage />
                </main>
            </div>
        );
    }

    // Pharmacist Sidebar Navigation
    // Show only the selected pharmacist module beside the sidebar.
    if (role === "pharmacist") {
        return (
            <div className="role-dashboard pharmacist-sidebar-dashboard">
                <PharmacistSidebar
                    activeKey={activePharmacistPage}
                    onSelect={setActivePharmacistPage}
                    onLogout={onLogout}
                    logoutError={logoutError}
                    displayName={displayName}
                />

                <main className="dashboard-content pharmacist-dashboard-content">
                    <PharmacistDashboard activeKey={activePharmacistPage} />
                </main>
            </div>
        );
    }

    return (
        <div className="role-dashboard">
            <header className="dashboard-topbar">
                {dashboardTitle}
                {dashboardLogout}
            </header>

            <main className="dashboard-content">
                {pages.map((Page, index) => (
                    <Page key={index} />
                ))}
            </main>
        </div>
    );
}

export default RoleDashboard;
