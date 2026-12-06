import { queryAPI } from "#lib/server/api/fetch.js";

/**
 * Retrieves aggregate command usage.
 */
export const queryUsage = async function (
    botId = null,
    module = null
) {
    return await queryAPI("/analytics/usage", {
        botId,
        module
    });
};

/**
 * Retrieves individual user analytics.
 */
export const queryUser = async function (
    userId,
    botId = null,
    module = null
) {
    return await queryAPI("/analytics/user", {
        userId,
        botId,
        module
    });
};

/**
 * Retrieves historical command activity.
 */
export const queryUsageHistory = async function (
    botId = null,
    module = null,
    period = "24h",
    groupBy = "total"
) {
    return await queryAPI("/analytics/history", {
        botId,
        module,
        period,
        groupBy
    });
};

/**
 * Retrieves command usage by module.
 */
export const queryModuleUsage = async function (
    botId = null
) {
    return await queryAPI("/analytics/modules", {
        botId
    });
};

/**
 * Retrieves registered and historical analytics bots.
 */
export const queryAnalyticsBots = async function () {
    return await queryAPI("/analytics/bots", {});
};

/**
 * Retrieves historical server and member growth.
 */
export const queryGrowth = async function (
    botId = null,
    period = "24h",
    groupBy = "total"
) {
    return await queryAPI("/analytics/growth", {
        botId,
        period,
        groupBy
    });
};

export const queryPerformance = async function (
    botId = null,
    period = "24h",
    module = null,
    metric = "response"
) {
    return await queryAPI("/analytics/performance", {
        botId,
        period,
        module,
        metric
    });
};