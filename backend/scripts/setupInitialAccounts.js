// ==========================================
// Login and Security Requirements - Secure initial account setup
// ==========================================
// Reads passwords from environment variables only.
// Passwords are hashed with bcrypt and are never displayed or logged.

import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";

// Fixed usernames requested for the four roles.
// Doctor is linked to doctor ID 1 and patient to patient ID 1.
const accounts = [
    {
        role: "doctor",
        username: "doctor1",
        full_name: "Doctor One",
        doctor_id: 1,
        patient_id: null,
        passwordVariable: "SEED_DOCTOR_PASSWORD"
    },
    {
        role: "nurse",
        username: "nurse1",
        full_name: "Nurse One",
        doctor_id: null,
        patient_id: null,
        passwordVariable: "SEED_NURSE_PASSWORD"
    },
    {
        role: "patient",
        username: "patient1",
        full_name: "Patient One",
        doctor_id: null,
        patient_id: 1,
        passwordVariable: "SEED_PATIENT_PASSWORD"
    },
    {
        role: "pharmacist",
        username: "pharmacist1",
        full_name: "Pharmacist One",
        doctor_id: null,
        patient_id: null,
        passwordVariable: "SEED_PHARMACIST_PASSWORD"
    }
];

// Check that every password was supplied before touching the database.
const findMissingVariables = () => {
    const missing = [];

    accounts.forEach((account) => {
        const value = process.env[account.passwordVariable];

        if (!value || !value.trim()) {
            missing.push(account.passwordVariable);
        }
    });

    return missing;
};

// Check whether a username already exists so the script can be run safely again.
const usernameExists = async (connection, username) => {
    const [rows] = await connection.execute(
        "SELECT user_id FROM users WHERE username = ?",
        [username]
    );

    return rows.length > 0;
};

// Create all four accounts. Any failure rolls back the whole setup.
const setupAccounts = async () => {
    const missing = findMissingVariables();

    if (missing.length > 0) {
        console.error(
            "Account setup stopped. Missing environment variables: " +
            missing.join(", ")
        );
        console.error("Set them in backend/.env, then run the setup again.");
        process.exitCode = 1;
        return;
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        for (const account of accounts) {

            // Skip an account that was already created by an earlier run.
            if (await usernameExists(connection, account.username)) {
                console.log(
                    "Skipped " + account.role + " account (already exists): " +
                    account.username
                );
                continue;
            }

            // Hash the password. The plaintext value is never printed.
            const passwordHash = await bcrypt.hash(
                process.env[account.passwordVariable],
                10
            );

            await connection.execute(
                `INSERT INTO users
                (role, username, password_hash, full_name, patient_id, doctor_id)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    account.role,
                    account.username,
                    passwordHash,
                    account.full_name,
                    account.patient_id,
                    account.doctor_id
                ]
            );

            console.log(
                "Created " + account.role + " account: " + account.username
            );
        }

        await connection.commit();
        console.log("Initial account setup completed successfully.");

    } catch (error) {
        await connection.rollback();
        console.error("Initial account setup failed: " + error.message);
        process.exitCode = 1;

    } finally {
        connection.release();
        await pool.end();
    }
};

setupAccounts();
