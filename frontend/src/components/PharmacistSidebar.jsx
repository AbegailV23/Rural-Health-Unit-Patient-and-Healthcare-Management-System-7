// Pharmacist dashboard sidebar navigation.
// Uses the same visual pattern as the existing Nurse sidebar.

const pharmacistMenuItems = [
    {
        key: "medicine-inventory",
        label: "Medicine Inventory",
        icon: "▤"
    },
    {
        key: "medicine-administration",
        label: "Medicine Administration Records",
        icon: "◷"
    }
];

function PharmacistSidebar({ activeKey, onSelect, onLogout, logoutError, displayName }) {
    return (
        <aside className="pharmacist-sidebar">
            <h1 className="pharmacist-sidebar-title">Pharmacist Dashboard</h1>

            <div className="sidebar-account">
                <span>Signed in as</span>
                <strong>{displayName}</strong>
            </div>

            {pharmacistMenuItems.map((item) => (
                <button
                    type="button"
                    key={item.key}
                    className={
                        "pharmacist-sidebar-item" +
                        (activeKey === item.key ? " active" : "")
                    }
                    aria-current={
                        activeKey === item.key ? "page" : undefined
                    }
                    onClick={() => onSelect(item.key)}
                >
                    <span className="pharmacist-sidebar-icon" aria-hidden="true">
                        {item.icon}
                    </span>
                    <span>{item.label}</span>
                </button>
            ))}

            <div className="pharmacist-sidebar-footer">
                {logoutError && (
                    <span className="logout-error">{logoutError}</span>
                )}
                <button
                    type="button"
                    className="pharmacist-logout-button"
                    onClick={onLogout}
                >
                    Log out
                </button>
            </div>
        </aside>
    );
}

export default PharmacistSidebar;