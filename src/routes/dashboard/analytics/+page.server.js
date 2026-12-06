import { redirect } from "@sveltejs/kit";
import { getServices } from "#lib/server/api/services.js";

import {
    queryUsage,
    queryUsageHistory,
    queryModuleUsage,
    queryAnalyticsBots,
    queryGrowth,
    queryPerformance
} from "#lib/server/api/analytics.js";

const views = ["overview", "growth", "engagement", "performance"];
const groupings = ["total", "module", "bot"];
const metrics = ["execution", "acknowledgement", "response"];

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

    // Validate analytics view.

    let view = url.searchParams.get("view") ?? "overview";

    if (!views.includes(view)) {
        view = "overview";
    }

    // Validate period.

    const periods = ["24h", "7d", "30d"];

    if (view === "growth" || view === "performance") {
        periods.push("90d");
    }

    if (view === "growth") {
        periods.push("1y");
    }

    let period = url.searchParams.get("period") ?? "24h";

    if (!periods.includes(period)) {
        period = "24h";
    }

    // Validate bot selection.

    let botId = url.searchParams.get("botId") || null;

    if (botId && !/^\d{17,20}$/.test(botId)) {
        botId = null;
    }

    // Validate grouping.

    let groupBy = url.searchParams.get("groupBy") ?? "total";

    if (!groupings.includes(groupBy)) {
        groupBy = "total";
    }

    if (botId && groupBy === "bot") {
        groupBy = "total";
    }

    if (view === "growth" && groupBy === "module") {
        groupBy = "total";
    }

    if (view === "performance") {
        groupBy = "total";
    }

    // Validate performance filters.

    let module = null;

    if (view === "performance") {
        module = url.searchParams.get("module")?.trim() || null;
    }

    let metric = url.searchParams.get("metric") ?? "response";

    if (!metrics.includes(metric)) {
        metric = "response";
    }

    // Request only relevant analytics.

    const requests = {
        bots: queryAnalyticsBots()
    };

    if (view === "overview" || view === "engagement") {
        requests.usage = queryUsage(botId);

        requests.history = queryUsageHistory(
            botId,
            null,
            period,
            groupBy
        );
    }

    if (view === "engagement") {
        requests.modules = queryModuleUsage(botId);
    }

    if (view === "overview" || view === "growth") {
        requests.services = getServices();
    }

    if (view === "growth") {
        requests.growth = queryGrowth(
            botId,
            period,
            groupBy
        );
    }

    if (view === "overview") {
        requests.performance = queryPerformance(
            botId,
            "24h",
            null,
            "execution"
        );
    }

    if (view === "performance") {
        requests.performance = queryPerformance(
            botId,
            period,
            module,
            metric
        );
    }

    // Resolve requests independently.

    const results = {};

    await Promise.all(
        Object.entries(requests).map(async ([key, request]) => {
            try {
                const result = await request;

                if (result && !result.error) {
                    results[key] = result.content;
                } else {
                    results[key] = null;
                }

            } catch (error) {
                results[key] = null;
            }
        })
    );

    // Aggregate live bot statistics.

    const botStats = Object.create(null);

    let services = [];

    if (Array.isArray(results.services)) {
        services = results.services;
    }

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

    // Calculate combined reach.

    let reach = null;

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

    // Retrieve available bots.

    let bots = [];

    if (Array.isArray(results.bots)) {
        bots = results.bots;
    }

    return {
        view,
        period,
        groupBy,
        botId,
        module,
        metric,

        bots,
        botsAvailable: Array.isArray(results.bots),

        reach,

        usage: results.usage ?? null,
        history: results.history ?? null,
        modules: results.modules ?? null,
        growth: results.growth ?? null,
        performance: results.performance ?? null,

        updatedAt: Date.now()
    };
};