import { redirect } from "@sveltejs/kit";

import {
    deleteSession
} from "#lib/server/auth/session.js";

export const POST = function ({ cookies }) {
    deleteSession(cookies);

    redirect(303, "/");
};