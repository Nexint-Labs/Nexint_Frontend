import { randomBytes } from "node:crypto";
import { redirect } from "@sveltejs/kit";
import { dev } from "$app/environment";

import {
    getAuthorizationURL
} from "#lib/server/auth/discord.js";

export const GET = function ({ cookies }) {
    const state = randomBytes(32).toString("hex");

    cookies.set("discord_oauth_state", state, {
        path: "/",
        httpOnly: true,
        secure: !dev,
        sameSite: "lax",
        maxAge: 600
    });

    redirect(
        302,
        getAuthorizationURL(state),
        { external: ["https://discord.com"] }
    );
};