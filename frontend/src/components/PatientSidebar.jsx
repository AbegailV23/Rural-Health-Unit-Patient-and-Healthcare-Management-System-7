// Patient dashboard sidebar navigation.
// Uses the same visual pattern as the existing Nurse sidebar.

const patientMenuItems = [
    {
        key: "appointment",
        label: "Book an Appointment",
        icon: "▦"
    }
];

function PatientSidebar({ activeKey, onSelect, onLogout, logoutError, displayName }) {
    return (
        <aside className="patient-sidebar">
            <h1 className="patient-sidebar-title">Patient Dashboard</h1>

            <div className="sidebar-account">
                <span>Signed in as</span>
                <strong>{displayName}</strong>
            </div>

            {patientMenuItems.map((item) => (
                <button
                    type="button"
                    key={item.key}
                    className={
                        "patient-sidebar-item" +
                        (activeKey === item.key ? " active" : "")
                    }
                    aria-current={
                        activeKey === item.key ? "page" : undefined
                    }
                    onClick={() => onSelect(item.key)}
                >
                    <span className="patient-sidebar-icon" aria-hidden="true">
                        {item.icon}
                    </span>
                    <span>{item.label}</span>
                </button>
            ))}

            <div className="patient-sidebar-footer">
                {logoutError && (
                    <span className="logout-error">{logoutError}</span>
                )}
                <button
                    type="button"
                    className="patient-logout-button"
                    onClick={onLogout}
                >
                    Log out
                </button>
            </div>
        </aside>
    );
}

export default PatientSidebar;
