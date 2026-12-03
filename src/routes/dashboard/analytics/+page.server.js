import { redirect } from "@sveltejs/kit";

import {
    queryUsage,
    queryUsageHistory,
    queryModuleUsage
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

    if (!periods.includes(period)) {
        period = "24h";
    }

    if (!groupings.includes(groupBy)) {
        groupBy = "total";
    }

    const results = await Promise.all([
        queryUsage(),
        queryUsageHistory(
            null,
            null,
            period,
            groupBy
        ),
        queryModuleUsage()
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

        period,
        groupBy,

        updatedAt: Date.now()
    };
};