import { redirect } from "@sveltejs/kit";

import {
    queryUsage,
    queryUsageHistory,
    queryModuleUsage
} from "#lib/server/api/analytics.js";

import { bots, getBot } from "#lib/config/bots.js";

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
    let botId = url.searchParams.get("botId");

    if (!periods.includes(period)) {
        period = "24h";
    }

    if (!groupings.includes(groupBy)) {
        groupBy = "total";
    }

    if (!getBot(botId)) {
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
        queryModuleUsage(botId)
    ]);

    const getContent = function (result) {
        if (!result || result.error) {
            return null;
        }

        return result.content;
    };

    return {
        usage: getContent(results[0]),
        history: getContent(results[1]),
        modules: getContent(results[2]),

        bots,
        botId,
        period,
        groupBy,

        updatedAt: Date.now()
    };
};