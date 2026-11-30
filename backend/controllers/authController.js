// Login and Security Requirements - HTTP request handling
// Sends safe account details back and stores the token in a cookie.

import * as authService from "../services/authService.js";
import {
    SESSION_COOKIE_NAME,
    getTokenFromCookies,
    sessionCookieOptions
} from "../utils/auth.js";

export async function registerPatient(req, res) {
    try {
        const user = await authService.registerPatient(req.body || {});

        res.status(201).json({
            message: "Patient registration successful. You can now sign in.",
            user
        });

    } catch (error) {
        const statusCode = error.statusCode || 500;

        res.status(statusCode).json({
            message: statusCode >= 500
                ? "Registration failed. Please try again."
                : error.message
        });
    }
}

export async function login(req, res) {
    try {
        const result = await authService.login(req.body || {});

        res.cookie(
            SESSION_COOKIE_NAME,
            result.token,
            sessionCookieOptions()
        );

        res.json({
            message: "Login successful.",
            user: result.user
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
}

export async function logout(req, res) {
    try {
        await authService.logout(getTokenFromCookies(req));

        res.clearCookie(SESSION_COOKIE_NAME, {
            httpOnly: true,
            sameSite: "lax",
            path: "/"
        });

        res.json({
            message: "Logout successful."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

export function getCurrentUser(req, res) {
    res.json({
        user: req.user
    });
}
