
import { useState } from "react";

// Login and Security Requirements
const AUTH_URL = "http://localhost:3000/api/auth";

const roles = [
    { short: "DR", name: "Doctor" },
    { short: "NU", name: "Nurse" },
    { short: "PT", name: "Patient" },
    { short: "PH", name: "Pharmacist" }
];

const emptyRegistration = {
    first_name: "",
    middle_name: "",
    last_name: "",
    birth_date: "",
    gender: "",
    address: "",
    contact_number: "",
    username: "",
    password: "",
    confirm_password: ""
};

// Validate patient registration
function validateRegistration(values) {

    const requiredFields = [
        "first_name",
        "last_name",
        "birth_date",
        "gender",
        "address",
        "contact_number",
        "username",
        "password",
        "confirm_password"
    ];

    if (requiredFields.some((field) => !String(values[field]).trim())) {
        return "Please complete all required fields.";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.birth_date)) {
        return "Please enter a valid birth date.";
    }

    const birthDate = new Date(`${values.birth_date}T00:00:00`);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
        return "Please enter a valid birth date.";
    }

    // Contact number must contain exactly 11 digits
    if (!/^09[0-9]{9}$/.test(values.contact_number)) {
        return "Contact number must start with 09 and contain 11 digits.";
    }

    if (!/^[A-Za-z0-9_.-]{3,100}$/.test(values.username.trim())) {
        return "Username must be 3-100 characters and use only letters, numbers, dots, dashes or underscores.";
    }

    if (
        values.password.length < 8 ||
        values.password.length > 72 ||
        !/[A-Za-z]/.test(values.password) ||
        !/\d/.test(values.password)
    ) {
        return "Password must be 8-72 characters and include at least one letter and one number.";
    }

    if (values.password !== values.confirm_password) {
        return "Password and confirm password do not match.";
    }

    return "";
}

function LoginPage({ onLogin }) {

    const [view, setView] = useState("login");

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [registration, setRegistration] = useState({
        ...emptyRegistration
    });

    // Switch between login and registration
    const switchView = (nextView) => {
        setView(nextView);
        setError("");
        setSuccess("");
    };

    // Update registration fields
    const updateRegistration = (field, value) => {
        setRegistration((current) => ({
            ...current,
            [field]: value
        }));
    };

    // Login existing accounts
    const handleSubmit = async (event) => {

        event.preventDefault();
        setError("");
        setSuccess("");

        if (!username.trim() || !password) {
            setError("Please enter your username and password.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch(`${AUTH_URL}/login`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username.trim(),
                    password
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Login failed. Please try again."
                );
            }

            onLogin(data.user);

        } catch (requestError) {

            setError(requestError.message);

        } finally {

            setLoading(false);
        }
    };

    // Register new patient accounts
    const handleRegisterSubmit = async (event) => {

        event.preventDefault();
        setError("");
        setSuccess("");

        const validationError = validateRegistration(registration);

        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);

        try {

            const payload = {
                ...registration,
                first_name: registration.first_name.trim(),
                middle_name: registration.middle_name.trim(),
                last_name: registration.last_name.trim(),
                birth_date: registration.birth_date.trim(),
                gender: registration.gender.trim(),
                address: registration.address.trim(),
                contact_number: registration.contact_number.trim(),
                username: registration.username.trim()
            };

            const response = await fetch(`${AUTH_URL}/signup`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Registration failed. Please try again."
                );
            }

            setRegistration({ ...emptyRegistration });

            setSuccess(
                data.message ||
                "Patient account created. You can now sign in."
            );

        } catch (requestError) {

            setError(requestError.message);

        } finally {

            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className={
                view === "signup"
                    ? "login-shell signup-shell"
                    : "login-shell"
            }>

                {/* LEFT BLUE PANEL */}

                <aside className="login-showcase">

                    <div className="login-brand">

                        <span className="brand-mark">+</span>

                        <div>
                            <strong>Rural Health Unit</strong>
                            <small>
                                Patient &amp; Healthcare Management
                            </small>
                        </div>

                    </div>

                    <div className="showcase-content">

                        <span className="showcase-tag">
                            SECURE STAFF &amp; PATIENT ACCESS
                        </span>

                        <h1>
                            Care that stays close to home.
                        </h1>

                        <p>
                            One connected system for appointments,
                            medical records, follow-ups and medicine care.
                        </p>

                        <div className="role-grid">

                            {roles.map((role) => (

                                <div
                                    className="role-tile"
                                    key={role.short}
                                >

                                    <span className="role-icon">
                                        {role.short}
                                    </span>

                                    <strong>{role.name}</strong>

                                </div>

                            ))}

                        </div>

                    </div>

                    <p className="showcase-footer">
                        Authorised accounts only · Session protected
                    </p>

                </aside>

                {/* RIGHT FORM PANEL */}

                <section className="login-panel">

                    {view === "login" ? (

                        /* SIGN IN FORM */

                        <form
                            className="login-card"
                            onSubmit={handleSubmit}
                        >

                            <span className="login-kicker">
                                Welcome back
                            </span>

                            <h2>Sign in to your dashboard</h2>

                            <p className="login-subtitle">
                                Enter your assigned account details to continue.
                            </p>

                            <div className="login-field">

                                <label htmlFor="login-username">
                                    Username
                                </label>

                                <input
                                    id="login-username"
                                    type="text"
                                    autoComplete="username"
                                    value={username}
                                    onChange={(event) =>
                                        setUsername(event.target.value)
                                    }
                                    placeholder="Enter your username"
                                />

                            </div>

                            <div className="login-field">

                                <label htmlFor="login-password">
                                    Password
                                </label>

                                <input
                                    id="login-password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Enter your password"
                                />

                            </div>

                            {error && (
                                <div className="login-error">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? "Signing in..." : "Sign in"}
                            </button>

                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => switchView("signup")}
                            >
                                Sign up as a patient
                            </button>

                            <p className="login-note">
                                Doctor, Nurse and Pharmacist accounts
                                are managed by the system administrator.
                            </p>

                        </form>

                    ) : (

                        /* PATIENT REGISTRATION FORM */

                        <form
                            className="login-card signup-card"
                            onSubmit={handleRegisterSubmit}
                        >

                            <span className="login-kicker">
                                Patient registration
                            </span>

                            <h2>Create your patient account</h2>

                            <p className="login-subtitle">
                                Register as a patient to book appointments.
                                Staff accounts are not created here.
                            </p>

                            <div className="signup-grid">

                                {/* FIRST NAME */}

                                <div className="login-field">

                                    <label htmlFor="signup-first-name">
                                        First Name
                                    </label>

                                    <input
                                        id="signup-first-name"
                                        type="text"
                                        autoComplete="given-name"
                                        value={registration.first_name}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "first_name",
                                                event.target.value
                                            )
                                        }
                                        placeholder="First name"
                                        required
                                    />

                                </div>

                                {/* MIDDLE NAME */}

                                <div className="login-field">

                                    <label htmlFor="signup-middle-name">
                                        Middle Name
                                    </label>

                                    <input
                                        id="signup-middle-name"
                                        type="text"
                                        autoComplete="additional-name"
                                        value={registration.middle_name}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "middle_name",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Optional"
                                    />

                                </div>

                                {/* LAST NAME */}

                                <div className="login-field">

                                    <label htmlFor="signup-last-name">
                                        Last Name
                                    </label>

                                    <input
                                        id="signup-last-name"
                                        type="text"
                                        autoComplete="family-name"
                                        value={registration.last_name}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "last_name",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Last name"
                                        required
                                    />

                                </div>

                                {/* BIRTH DATE */}

                                <div className="login-field">

                                    <label htmlFor="signup-birth-date">
                                        Birth Date
                                    </label>

                                    <input
                                        id="signup-birth-date"
                                        type="date"
                                        autoComplete="bday"
                                        max={new Date().toLocaleDateString("sv-SE")}
                                        value={registration.birth_date}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "birth_date",
                                                event.target.value
                                            )
                                        }
                                        required
                                    />

                                </div>

                                {/* GENDER */}

                                <div className="login-field">

                                    <label htmlFor="signup-gender">
                                        Gender
                                    </label>

                                    <select
                                        id="signup-gender"
                                        value={registration.gender}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "gender",
                                                event.target.value
                                            )
                                        }
                                        required
                                    >

                                        <option value="">
                                            Select gender
                                        </option>

                                        <option value="Male">
                                            Male
                                        </option>

                                        <option value="Female">
                                            Female
                                        </option>

                                        <option value="Other">
                                            Other
                                        </option>

                                    </select>

                                </div>

                                {/* CONTACT NUMBER - 11 DIGITS ONLY */}

                                <div className="login-field">

                                    <label htmlFor="signup-contact-number">
                                        Contact Number
                                    </label>

                                    <input
                                        id="signup-contact-number"
                                        type="tel"
                                        autoComplete="tel"
                                        inputMode="numeric"
                                        maxLength={11}
                                        pattern="09[0-9]{9}"
                                        value={registration.contact_number}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "contact_number",
                                                event.target.value
                                                    .replace(/[^0-9]/g, "")
                                                    .slice(0, 11)
                                            )
                                        }
                                        placeholder="09XXXXXXXXX"
                                        required
                                    />

                                </div>

                                {/* ADDRESS */}

                                <div className="login-field signup-field-wide">

                                    <label htmlFor="signup-address">
                                        Address
                                    </label>

                                    <input
                                        id="signup-address"
                                        type="text"
                                        autoComplete="street-address"
                                        value={registration.address}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "address",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Complete address"
                                        required
                                    />

                                </div>

                                {/* USERNAME */}

                                <div className="login-field signup-field-wide">

                                    <label htmlFor="signup-username">
                                        Username
                                    </label>

                                    <input
                                        id="signup-username"
                                        type="text"
                                        autoComplete="username"
                                        value={registration.username}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "username",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Choose a username"
                                        required
                                    />

                                </div>

                                {/* PASSWORD */}

                                <div className="login-field">

                                    <label htmlFor="signup-password">
                                        Password
                                    </label>

                                    <input
                                        id="signup-password"
                                        type="password"
                                        autoComplete="new-password"
                                        value={registration.password}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "password",
                                                event.target.value
                                            )
                                        }
                                        placeholder="At least 8 characters"
                                        required
                                    />

                                </div>

                                {/* CONFIRM PASSWORD */}

                                <div className="login-field">

                                    <label htmlFor="signup-confirm-password">
                                        Confirm Password
                                    </label>

                                    <input
                                        id="signup-confirm-password"
                                        type="password"
                                        autoComplete="new-password"
                                        value={registration.confirm_password}
                                        onChange={(event) =>
                                            updateRegistration(
                                                "confirm_password",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Repeat password"
                                        required
                                    />

                                </div>

                            </div>

                            {error && (
                                <div className="login-error">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="login-success">
                                    {success}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Creating account..."
                                    : "Create patient account"
                                }
                            </button>

                            <button
                                type="button"
                                className="login-link-button"
                                disabled={loading}
                                onClick={() => switchView("login")}
                            >
                                Back to sign in
                            </button>

                        </form>

                    )}

                </section>

            </div>

        </div>
    );
}

export default LoginPage;
