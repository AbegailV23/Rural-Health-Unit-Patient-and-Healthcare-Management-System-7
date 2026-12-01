// Nurse dashboard sidebar navigation.
// Uses the same visual pattern as the existing Doctor sidebar.

const nurseMenuItems = [
    {
        key: "medical-records",
        label: "Medical Records",
        icon: "▤"
    },
    {
        key: "follow-up",
        label: "Follow-up Appointments",
        icon: "◷"
    }
];

function NurseSidebar({ activeKey, onSelect, onLogout, logoutError, displayName }) {
    return (
        <aside className="nurse-sidebar">
            <h1 className="nurse-sidebar-title">Nurse Dashboard</h1>

            <div className="sidebar-account">
                <span>Signed in as</span>
                <strong>{displayName}</strong>
            </div>

            {nurseMenuItems.map((item) => (
                <button
                    type="button"
                    key={item.key}
                    className={
                        "nurse-sidebar-item" +
                        (activeKey === item.key ? " active" : "")
                    }
                    aria-current={
                        activeKey === item.key ? "page" : undefined
                    }
                    onClick={() => onSelect(item.key)}
                >
                    <span className="nurse-sidebar-icon" aria-hidden="true">
                        {item.icon}
                    </span>
                    <span>{item.label}</span>
                </button>
            ))}

            <div className="nurse-sidebar-footer">
                {logoutError && (
                    <span className="logout-error">{logoutError}</span>
                )}
                <button
                    type="button"
                    className="nurse-logout-button"
                    onClick={onLogout}
                >
                    Log out
                </button>
            </div>
        </aside>
    );
}

export default NurseSidebar;
