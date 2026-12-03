import {
    createHmac,
    timingSafeEqual
} from "node:crypto";

import { env } from "$env/dynamic/private";
import { dev } from "$app/environment";

const sessionName = "nexint_session";
const sessionTTL = 86400; // 24 hours

const sign = function (payload) {
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
        throw new Error("Invalid session secret.");
    }

    return createHmac("sha256", env.SESSION_SECRET)
        .update(payload)
        .digest("base64url");
};

/**
 * Creates an authenticated session.
 */
export const createSession = function (cookies, user) {
    const session = {
        id: user.id,
        username: user.username,
        displayName: user.global_name ?? user.username,
        avatar: user.avatar,
        expires: Date.now() + (sessionTTL * 1000)
    };

    const payload = Buffer.from(
        JSON.stringify(session)
    ).toString("base64url");

    const signature = sign(payload);

    cookies.set(
        sessionName,
        `${payload}.${signature}`,
        {
            path: "/",
            httpOnly: true,
            secure: !dev,
            sameSite: "lax",
            maxAge: sessionTTL
        }
    );

    return session;
};

/**
 * Verifies and retrieves an authenticated session.
 */
export const getSession = function (cookies) {
    const token = cookies.get(sessionName);

    if (!token) {
        return null;
    }

    try {
        const parts = token.split(".");

        if (parts.length !== 2) {
            return null;
        }

        const [payload, signature] = parts;

        const expected = Buffer.from(sign(payload));
        const received = Buffer.from(signature);

        if (expected.length !== received.length) {
            return null;
        }

        if (!timingSafeEqual(expected, received)) {
            return null;
        }

        const session = JSON.parse(
            Buffer.from(payload, "base64url")
                .toString("utf8")
        );

        if (
            typeof session.id !== "string" ||
            typeof session.expires !== "number" ||
            session.expires <= Date.now()
        ) {
            return null;
        }

        return session;
    } catch {
        return null;
    }
};

/**
 * Deletes the browser's session cookie.
 */
export const deleteSession = function (cookies) {
    cookies.delete(sessionName, {
        path: "/"
    });
};

/**
 * Checks administrator authorization.
 */
export const isAdmin = function (userId) {
    const admins = (env.ADMIN_IDS ?? "")
        .split(",")
        .map(id => id.trim())
        .filter(Boolean);

    return admins.includes(userId);
};