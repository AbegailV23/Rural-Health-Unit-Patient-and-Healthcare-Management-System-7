// ==========================================
// Login and Security Requirements - Session cookie helpers
// ==========================================
// Keeps the cookie settings in one easy-to-read place.

export const SESSION_COOKIE_NAME = "rhuh_session";
export const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;

// Read the session token from the browser cookie header.
export function getTokenFromCookies(req) {
    const cookieHeader = req.headers.cookie || "";
    const cookies = {};

    cookieHeader.split(";").forEach((part) => {
        const separatorIndex = part.indexOf("=");

        if (separatorIndex === -1) {
            return;
        }

        const name = part.slice(0, separatorIndex).trim();
        const value = part.slice(separatorIndex + 1).trim();

        cookies[name] = decodeURIComponent(value);
    });

    return cookies[SESSION_COOKIE_NAME] || null;
}

// The token is stored in an httpOnly cookie, so JavaScript cannot read it.
export function sessionCookieOptions() {
    return {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: SESSION_MAX_AGE_MS,
        path: "/"
    };
}
