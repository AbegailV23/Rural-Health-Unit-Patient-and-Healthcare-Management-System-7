// Login and Security Requirements - Protected route middleware
// Checks the httpOnly session cookie before allowing access.

import * as authService from "../services/authService.js";
import { getTokenFromCookies } from "../utils/auth.js";

export async function requireAuth(req, res, next) {
    try {
        const token = getTokenFromCookies(req);
        const user = await authService.getCurrentUser(token);

        if (!user) {
            return res.status(401).json({
                message: "Please log in to continue."
            });
        }

        req.user = user;
        req.sessionToken = token;

        next();

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

// Optional helper for future role-protected APIs.
export function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied for this role."
            });
        }

        next();
    };
}
