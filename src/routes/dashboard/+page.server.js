import { redirect } from "@sveltejs/kit";

import {
    queryUser
} from "#lib/server/api/analytics.js";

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

    const result = await queryUser(
        locals.user.id
    );

    let analytics = null;
    let analyticsStatus = "unavailable";

    if (!result.error && result.content) {
        analytics = result.content;
        analyticsStatus = "available";
    } else if (result.status === 404) {
        analyticsStatus = "not_found";
    } else if (
        result.status === 403 &&
        result.title === "Opted Out"
    ) {
        analyticsStatus = "opted_out";
    }

    return {
        user: {
            id: locals.user.id,
            username: locals.user.username,
            displayName: locals.user.displayName,
            avatar: locals.user.avatar
        },

        isAdmin: locals.isAdmin,
        authenticated: true,

        analytics,
        analyticsStatus
    };
};