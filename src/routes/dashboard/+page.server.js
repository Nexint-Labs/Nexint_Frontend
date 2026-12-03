import { redirect } from "@sveltejs/kit";

export const load = function ({ locals }) {
    if (!locals.user) {
        redirect(303, "/");
    }

    return {
        user: {
            id: locals.user.id,
            username: locals.user.username,
            displayName: locals.user.displayName,
            avatar: locals.user.avatar
        },
        isAdmin: locals.isAdmin,
        authenticated: true
    };
};