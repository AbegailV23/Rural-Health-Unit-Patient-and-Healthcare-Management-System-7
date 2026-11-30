// Login and Security Requirements - Login state and role routing
// Shows the login page first, then only the dashboard for the logged-in role.

import { useEffect, useState } from "react";

import LoginPage from "./pages/LoginPage.jsx";
import RoleDashboard from "./components/RoleDashboard.jsx";

import "./style.css";

// Use localhost so login, /me and logout all share the same session cookie.
const AUTH_URL = "http://localhost:3000/api/auth";

function App() {
    const [user, setUser] = useState(null);
    const [checkingSession, setCheckingSession] = useState(true);
    const [logoutError, setLogoutError] = useState("");

    useEffect(() => {
        let active = true;

        const restoreSession = async () => {
            try {
                const response = await fetch(`${AUTH_URL}/me`, {
                    credentials: "include"
                });

                if (response.ok) {
                    const data = await response.json();

                    if (active) {
                        setUser(data.user);
                    }
                }

            } catch {
                // No active session is fine; the login page will be shown.

            } finally {
                if (active) {
                    setCheckingSession(false);
                }
            }
        };

        restoreSession();

        return () => {
            active = false;
        };
    }, []);

    const handleLogout = async () => {
        setLogoutError("");

        try {
            const response = await fetch(`${AUTH_URL}/logout`, {
                method: "POST",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Logout failed. Please try again.");
            }

            setUser(null);

        } catch (error) {
            setLogoutError(error.message);
        }
    };

    if (checkingSession) {
        return <div className="auth-loading">Checking login...</div>;
    }

    if (!user) {
        return <LoginPage onLogin={setUser} />;
    }

    return (
        <RoleDashboard
            user={user}
            onLogout={handleLogout}
            logoutError={logoutError}
        />
    );
}

export default App;
