import { redirect } from "@sveltejs/kit";

export const load = function ({ locals }) {
    if (!locals.user) {
        redirect(303, "/");
    }

    return {
        authenticated: true
    };
};