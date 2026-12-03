import { redirect } from "@sveltejs/kit";

export const load = function ({ locals, url }) {
    if (!locals.user) {
        redirect(303, "/");
    }

    return {
        pathname: url.pathname
    };
};