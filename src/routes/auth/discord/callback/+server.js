import { redirect, error } from "@sveltejs/kit";

import {
    exchangeCode,
    getDiscordUser
} from "#lib/server/auth/discord.js";

import {
    createSession
} from "#lib/server/auth/session.js";

import { log } from "@nexint/lumina/core/log.mjs";

export const GET = async function ({ url, cookies }) {
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");

    const expectedState = cookies.get(
        "discord_oauth_state"
    );

    cookies.delete("discord_oauth_state", {
        path: "/"
    });

    if (
        !code ||
        !state ||
        !expectedState ||
        state !== expectedState
    ) {
        error(400, "Invalid OAuth authorization.");
    }

    try {
        const token = await exchangeCode(code);

        const user = await getDiscordUser(
            token.access_token
        );

        createSession(cookies, user);
    } catch (err) {
        log.error(
            "Discord authentication failed:",
            err
        );

        error(502, "Discord authentication failed.");
    }

    redirect(303, "/dashboard");
};