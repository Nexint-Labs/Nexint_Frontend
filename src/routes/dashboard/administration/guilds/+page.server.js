import { redirect, error } from "@sveltejs/kit";

import {
    queryGuilds,
    queryGuildHistory
} from "#lib/server/api/guilds.js";

import {
    queryAnalyticsBots
} from "#lib/server/api/analytics.js";

export const load = async function ({
    locals,
    url,
    setHeaders,
    depends
}) {
    if (!locals.user) {
        redirect(303, "/");
    }

    if (!locals.isAdmin) {
        error(403, "Insufficient permissions.");
    }

    depends("nexint:guilds");

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    let botId = url.searchParams.get("botId") || null;
    let guildId = url.searchParams.get("guildId") || null;
    let search = url.searchParams.get("search");
    let page = Number(url.searchParams.get("page") ?? 0);
    let view = url.searchParams.get("view") ?? "active";

    if (botId && !/^\d{17,20}$/.test(botId)) {
        botId = null;
    }

    if (guildId && !/^\d{17,20}$/.test(guildId)) {
        guildId = null;
    }

    if (search) {
        search = search.trim().slice(0, 100);
    }

    if (
        !Number.isSafeInteger(page) ||
        page < 0 ||
        page > 10000
    ) {
        page = 0;
    }

    if (!["active", "departed", "history"].includes(view)) {
        view = "active";
    }

    let result;

    if (view === "history") {
        result = await queryGuildHistory(
            botId,
            guildId,
            page
        );
    } else {
        result = await queryGuilds(
            botId,
            search,
            page,
            view === "active"
        );
    }

    const botResult = await queryAnalyticsBots();

    let bots = [];

    if (
        botResult &&
        !botResult.error &&
        Array.isArray(botResult.content)
    ) {
        bots = botResult.content;
    }

    return {
        bots,
        botId,
        guildId,
        search,
        page,
        view,
        
        available:
            result.error === false &&
            !!result.content,

        guilds: result.content?.guilds ?? [],
        events: result.content?.events ?? [],

        total: result.content?.total ?? 0,
        pageSize: result.content?.pageSize ?? 50,

        updatedAt: Date.now()
    };
};