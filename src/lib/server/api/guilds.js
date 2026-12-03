import { queryAPI } from "#lib/server/api/fetch.js";

/**
 * Retrieves the guild directory.
 */
export const queryGuilds = async function (
    botId = null,
    search = null,
    page = 0,
    active = true
) {
    return await queryAPI("/guilds", {
        botId,
        search,
        page,
        active
    });
};

/**
 * Retrieves guild join and leave history.
 */
export const queryGuildHistory = async function (
    botId = null,
    guildId = null,
    page = 0
) {
    return await queryAPI("/guilds/history", {
        botId,
        guildId,
        page
    });
};