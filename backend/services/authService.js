// ==========================================
// Login and Security Requirements - Login and registration business logic
// ==========================================
// Compares bcrypt hashes, registers patient accounts and returns only safe account details.

import bcrypt from "bcryptjs";
import * as authModel from "../models/authModel.js";
import ValidationError from "../utils/ValidationError.js";

const SESSION_HOURS = 8;
const BCRYPT_ROUNDS = 10;

// The server decides which dashboard belongs to each role.
const dashboardsByRole = {
    doctor: "doctor",
    nurse: "nurse",
    patient: "patient",
    pharmacist: "pharmacist"
};

const dashboardTitlesByRole = {
    doctor: "Doctor",
    nurse: "Nurse",
    patient: "Patient",
    pharmacist: "Pharmacist"
};

// Exact display-name labels required for non-patient roles.
const displayNamesByRole = {
    doctor: "Doctor",
    nurse: "Nurse",
    pharmacist: "Pharmacist"
};

const ALLOWED_GENDERS = ["Male", "Female", "Other"];
const USERNAME_PATTERN = /^[A-Za-z0-9_.-]+$/;
const CONTACT_PATTERN = /^[0-9+()\-\s]{7,20}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const cleanString = (value) =>
    typeof value === "string" ? value.trim() : "";

function buildDisplayName(user) {
    if (user.role !== "patient") {
        return displayNamesByRole[user.role] || "Unknown";
    }

    const patientName = [
        user.patient_first_name,
        user.patient_middle_name,
        user.patient_last_name
    ]
        .map(cleanString)
        .filter((part) => part.length > 0)
        .join(" ");

    return patientName || cleanString(user.full_name) || "Patient";
}

// Never return password_hash to the frontend.
function toPublicUser(user) {
    return {
        user_id: user.user_id,
        role: user.role,
        username: user.username,
        full_name: user.full_name,
        display_name: buildDisplayName(user),
        patient_id: user.patient_id,
        doctor_id: user.doctor_id,
        dashboard: dashboardsByRole[user.role] || null,
        dashboard_title: dashboardTitlesByRole[user.role] || "Unknown"
    };
}

function isValidDate(value) {
    if (!DATE_PATTERN.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        date <= new Date();
}

function validateRegistration(registration) {
    const data = registration || {};
    const firstName = cleanString(data.first_name);
    const middleName = cleanString(data.middle_name);
    const lastName = cleanString(data.last_name);
    const birthDate = cleanString(data.birth_date);
    const gender = cleanString(data.gender);
    const address = cleanString(data.address);
    const contactNumber = cleanString(data.contact_number);
    const username = cleanString(data.username);
    const password = typeof data.password === "string" ? data.password : "";
    const confirmPassword =
        typeof data.confirm_password === "string" ? data.confirm_password : "";

    if (!firstName || !lastName || !birthDate || !gender || !address ||
        !contactNumber || !username || !password || !confirmPassword) {
        throw new ValidationError("Please complete all required fields.", 400);
    }

    if (firstName.length > 100 || middleName.length > 100 || lastName.length > 100) {
        throw new ValidationError("Name fields must not exceed 100 characters.", 400);
    }

    if (!isValidDate(birthDate)) {
        throw new ValidationError("Please enter a valid birth date.", 400);
    }

    if (!ALLOWED_GENDERS.includes(gender)) {
        throw new ValidationError("Please select a valid gender.", 400);
    }

    if (address.length > 500) {
        throw new ValidationError("Address must not exceed 500 characters.", 400);
    }

    if (!CONTACT_PATTERN.test(contactNumber)) {
        throw new ValidationError("Please enter a valid contact number.", 400);
    }

    if (username.length < 3 || username.length > 100 ||
        !USERNAME_PATTERN.test(username)) {
        throw new ValidationError(
            "Username must be 3-100 characters and use only letters, numbers, dots, dashes or underscores.",
            400
        );
    }

    if (password.length < 8 || password.length > 72 ||
        !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        throw new ValidationError(
            "Password must be 8-72 characters and include at least one letter and one number.",
            400
        );
    }

    if (password !== confirmPassword) {
        throw new ValidationError("Password and confirm password do not match.", 400);
    }

    const fullName = [firstName, middleName, lastName]
        .filter((part) => part.length > 0)
        .join(" ");

    return {
        first_name: firstName,
        middle_name: middleName,
        last_name: lastName,
        full_name: fullName,
        birth_date: birthDate,
        gender,
        address,
        contact_number: contactNumber,
        username
    };
}

function isDuplicateUsernameError(error) {
    return error && (error.code === "ER_DUP_ENTRY" || error.errno === 1062);
}

// Register only patient accounts. The role is never taken from the request.
export async function registerPatient(registration) {
    const data = validateRegistration(registration);

    if (await authModel.usernameExists(data.username)) {
        throw new ValidationError("That username is already registered.", 409);
    }

    try {
        const passwordHash = await bcrypt.hash(registration.password, BCRYPT_ROUNDS);

        const user = await authModel.createPatientAccount({
            ...data,
            password_hash: passwordHash
        });

        return toPublicUser(user);

    } catch (error) {
        if (isDuplicateUsernameError(error)) {
            throw new ValidationError("That username is already registered.", 409);
        }

        throw error;
    }
}

// Validate credentials, verify the bcrypt hash, then save a session token.
export async function login(credentials) {
    const { username, password } = credentials || {};
    const cleanUsername = typeof username === "string" ? username.trim() : "";

    if (!cleanUsername || !password) {
        throw new ValidationError("Please enter your username and password.", 400);
    }

    const user = await authModel.findUserByUsername(cleanUsername);

    // Use one message for both cases so usernames cannot be discovered.
    if (!user) {
        throw new ValidationError("Invalid username or password.", 401);
    }

    const passwordMatches = await bcrypt.compare(String(password), user.password_hash);

    if (!passwordMatches) {
        throw new ValidationError("Invalid username or password.", 401);
    }

    const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
    const token = await authModel.createSession(user.user_id, expiresAt);

    return {
        token,
        user: toPublicUser(user)
    };
}

// Resolve a session cookie to the logged-in account.
export async function getCurrentUser(token) {
    if (!token) {
        return null;
    }

    const user = await authModel.findActiveSessionUser(token);

    return user ? toPublicUser(user) : null;
}

// Log out by deleting the current session only.
export async function logout(token) {
    if (token) {
        await authModel.deleteSession(token);
    }
}
