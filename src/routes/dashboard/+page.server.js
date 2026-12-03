
import { redirect } from "@sveltejs/kit";

import {
    queryUser,
    queryUsage
} from "#lib/server/api/analytics.js";

import { bots } from "#lib/config/bots.js";

export const load = async function ({
    locals,
    setHeaders
}) {
    if (!locals.user) {
        redirect(303, "/");
    }

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    const [personalResult, networkResult] = await Promise.all([
        queryUser(locals.user.id),
        queryUsage()
    ]);

    let analytics = null;
    let analyticsStatus = "unavailable";

    if (!personalResult.error && personalResult.content) {
        analytics = personalResult.content;
        analyticsStatus = "available";
    } else if (personalResult.status === 404) {
        analyticsStatus = "not_found";
    } else if (
        personalResult.status === 403 &&
        personalResult.title === "Opted Out"
    ) {
        analyticsStatus = "opted_out";
    }

    const network = (
        !networkResult.error &&
        networkResult.content
    )
        ? networkResult.content
        : null;

    return {
        user: {
            id: locals.user.id,
            username: locals.user.username,
            displayName: locals.user.displayName,
            avatar: locals.user.avatar
        },

        isAdmin: locals.isAdmin,

        analytics,
        analyticsStatus,

        network,
        networkStatus: network ? "available" : "unavailable",

        bots: bots.map(bot => ({
            id: bot.id,
            name: bot.name,
            color: bot.color
        })),

        updatedAt: Date.now()
    };
};
