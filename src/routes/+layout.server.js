export const load = function ({ locals }) {
    let user = null;

    if (locals.user) {
        user = {
            id: locals.user.id,
            username: locals.user.username,
            displayName: locals.user.displayName,
            avatar: locals.user.avatar
        };
    }

    return {
        user,
        isAdmin: locals.isAdmin
    };
};