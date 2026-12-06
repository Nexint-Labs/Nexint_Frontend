import { redirect } from "@sveltejs/kit";
import { getServices } from "#lib/server/api/services.js";

import {
    queryUsage,
    queryUsageHistory,
    queryModuleUsage,
    queryAnalyticsBots
} from "#lib/server/api/analytics.js";

const periods = ["24h", "7d", "30d"];
const groupings = ["total", "module", "bot"];

export const load = async function ({
    locals,
    url,
    setHeaders
}) {
    if (!locals.user) {
        redirect(303, "/");
    }

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    let period = url.searchParams.get("period") ?? "24h";
    let groupBy = url.searchParams.get("groupBy") ?? "total";
    let botId = url.searchParams.get("botId") || null;

    if (!periods.includes(period)) {
        period = "24h";
    }

    if (!groupings.includes(groupBy)) {
        groupBy = "total";
    }

    if (botId && !/^\d{17,20}$/.test(botId)) {
        botId = null;
    }

    if (botId && groupBy === "bot") {
        groupBy = "total";
    }

    const results = await Promise.all([
        queryUsage(botId),
        queryUsageHistory(
            botId,
            null,
            period,
            groupBy
        ),
        queryModuleUsage(botId),
        queryAnalyticsBots(),
        getServices()
    ]);

    const getContent = function (result) {
        if (!result || result.error) {
            return null;
        }

        return result.content;
    };

    const services = getContent(results[4]);

    let reach = null;

    if (Array.isArray(services)) {
        const botStats = {};

        for (const service of services) {
            if (!Array.isArray(service.instances)) continue;

            for (const instance of service.instances) {
                if (instance.status !== "online") continue;

                const discord = instance.discord;

                if (!discord?.botId) continue;
                if (botId && discord.botId !== botId) continue;

                if (!Number.isSafeInteger(discord.guilds)) continue;
                if (!Number.isSafeInteger(discord.members)) continue;
                if (discord.guilds < 0 || discord.members < 0) continue;

                const existing = botStats[discord.botId];

                if (
                    existing &&
                    existing.updatedAt >= discord.updatedAt
                ) {
                    continue;
                }

                botStats[discord.botId] = discord;
            }
        }

        const records = Object.values(botStats);

        if (records.length) {
            reach = {
                guilds: 0,
                members: 0,
                bots: records.length
            };

            for (const record of records) {
                reach.guilds += record.guilds;
                reach.members += record.members;
            }
        }
    }

    const discoveredBots = getContent(results[3]);

    let bots = [];

    if (Array.isArray(discoveredBots)) {
        bots = discoveredBots;
    }

    return {
        usage: getContent(results[0]),
        history: getContent(results[1]),
        modules: getContent(results[2]),

        reach,

        bots,
        botsAvailable: Array.isArray(discoveredBots),
        botId,
        period,
        groupBy,

        updatedAt: Date.now()
    };
};