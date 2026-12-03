import {
    getSession,
    isAdmin
} from "$lib/server/auth/session.js";

export const handle = async function ({
    event,
    resolve
}) {
    event.locals.user = getSession(event.cookies);
    event.locals.isAdmin = false;

    if (event.locals.user) {
        event.locals.isAdmin = isAdmin(
            event.locals.user.id
        );
    }

    return await resolve(event);
};