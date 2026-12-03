
import { redirect } from "@sveltejs/kit";

export const load = function ({ locals, setHeaders }) {
    if (!locals.user) {
        redirect(303, "/");
    }

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    return {
        user: {
            id: locals.user.id,
            username: locals.user.username,
            displayName: locals.user.displayName,
            avatar: locals.user.avatar
        },

        isAdmin: locals.isAdmin
    };
};
