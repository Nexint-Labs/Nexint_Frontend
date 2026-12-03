import { env } from "$env/dynamic/private";

const discordAPI = "https://discord.com/api/v10";

/**
 * Generates the Discord authorization URL.
 */
export const getAuthorizationURL = function (state) {
    const url = new URL(
        "https://discord.com/oauth2/authorize"
    );

    url.searchParams.set(
        "client_id",
        env.DISCORD_CLIENT_ID
    );

    url.searchParams.set(
        "redirect_uri",
        env.DISCORD_REDIRECT_URI
    );

    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "identify");
    url.searchParams.set("state", state);

    return url.toString();
};

/**
 * Exchanges an authorization code for an access token.
 */
export const exchangeCode = async function (code) {
    const body = new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        redirect_uri: env.DISCORD_REDIRECT_URI,
        code
    });

    const response = await fetch(
        `${discordAPI}/oauth2/token`,
        {
            method: "POST",

            headers: {
                "Content-Type":
                    "application/x-www-form-urlencoded"
            },

            body,
            signal: AbortSignal.timeout(10000)
        }
    );

    if (!response.ok) {
        throw new Error(
            `Discord token exchange failed: ${response.status}`
        );
    }

    return await response.json();
};

/**
 * Retrieves the authenticated Discord user.
 */
export const getDiscordUser = async function (accessToken) {
    const response = await fetch(
        `${discordAPI}/users/@me`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`
            },

            signal: AbortSignal.timeout(10000)
        }
    );

    if (!response.ok) {
        throw new Error(
            `Discord user request failed: ${response.status}`
        );
    }

    return await response.json();
};