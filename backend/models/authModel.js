// Login and Security Requirements - Database access for users and sessions
// Uses the existing users, patient and sessions tables only.

import crypto from "crypto";
import pool from "../config/db.js";

// Find one account by its unique username.
// Patient name fields are joined so the public user can expose a real display name.
export async function findUserByUsername(username) {
    const [rows] = await pool.query(
        `SELECT
            u.user_id,
            u.role,
            u.username,
            u.password_hash,
            u.full_name,
            u.patient_id,
            u.doctor_id,
            p.first_name AS patient_first_name,
            p.middle_name AS patient_middle_name,
            p.last_name AS patient_last_name
        FROM users u
        LEFT JOIN patient p ON u.patient_id = p.patient_id
        WHERE u.username = ?`,
        [username]
    );

    return rows[0] || null;
}

// Check a username before starting registration. The unique index is still
// authoritative, so a concurrent duplicate is handled by createPatientAccount().
export async function usernameExists(username) {
    const [rows] = await pool.query(
        "SELECT 1 FROM users WHERE username = ? LIMIT 1",
        [username]
    );

    return rows.length > 0;
}

// Create the patient record and login account together.
// The role is fixed here as an additional safeguard against client-supplied roles.
export async function createPatientAccount(data) {
    const connection = await pool.getConnection();
    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        const [patientResult] = await connection.execute(
            `INSERT INTO patient
            (first_name, middle_name, last_name, birth_date, gender, address, contact_number)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                data.first_name,
                data.middle_name,
                data.last_name,
                data.birth_date,
                data.gender,
                data.address,
                data.contact_number
            ]
        );

        const patientId = patientResult.insertId;

        const [userResult] = await connection.execute(
            `INSERT INTO users
            (role, username, password_hash, full_name, patient_id, doctor_id)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                "patient",
                data.username,
                data.password_hash,
                data.full_name,
                patientId,
                null
            ]
        );

        await connection.commit();
        transactionStarted = false;

        return {
            user_id: userResult.insertId,
            role: "patient",
            username: data.username,
            full_name: data.full_name,
            patient_id: patientId,
            doctor_id: null,
            patient_first_name: data.first_name,
            patient_middle_name: data.middle_name,
            patient_last_name: data.last_name
        };

    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
        }

        throw error;

    } finally {
        connection.release();
    }
}

// Create a new login session. A random token is used instead of a password.
export async function createSession(userId, expiresAt) {
    const token = crypto.randomBytes(32).toString("hex");

    await pool.query(
        `INSERT INTO sessions (token, user_id, expires_at)
        VALUES (?, ?, ?)`,
        [token, userId, expiresAt]
    );

    return token;
}

// Find an active session and join it to its account.
export async function findActiveSessionUser(token) {
    const [rows] = await pool.query(
        `SELECT
            u.user_id,
            u.role,
            u.username,
            u.full_name,
            u.patient_id,
            u.doctor_id,
            p.first_name AS patient_first_name,
            p.middle_name AS patient_middle_name,
            p.last_name AS patient_last_name,
            s.expires_at
        FROM sessions s
        INNER JOIN users u ON s.user_id = u.user_id
        LEFT JOIN patient p ON u.patient_id = p.patient_id
        WHERE s.token = ? AND s.expires_at > NOW()`,
        [token]
    );

    return rows[0] || null;
}

// Remove only the session that belongs to the logout request.
export async function deleteSession(token) {
    await pool.query(
        "DELETE FROM sessions WHERE token = ?",
        [token]
    );
}
